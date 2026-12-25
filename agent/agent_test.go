package main

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"sync/atomic"
	"testing"
	"testing/fstest"
	"time"
)

func TestSignatureMatchesSite(t *testing.T) {
	b, err := os.ReadFile("testdata/signature.json")
	if err != nil {
		t.Fatal(err)
	}
	var f struct{ Secret, Body, Signature string }
	if err := json.Unmarshal(b, &f); err != nil {
		t.Fatal(err)
	}
	if got := sign(f.Secret, []byte(f.Body)); got != f.Signature {
		t.Errorf("sign = %s, want %s", got, f.Signature)
	}
	// The body must also be what this program would send.
	got, _ := json.Marshal(deviceReport{Type: "device", At: 1767225600000, UptimeSeconds: 90061, Battery: &battery{Percent: 39}})
	if string(got) != f.Body {
		t.Errorf("body = %s, want %s", got, f.Body)
	}
}

func TestParsePmset(t *testing.T) {
	const head = "Now drawing from 'Battery Power'\n -InternalBattery-0 (id=1)\t"
	for in, want := range map[string]*battery{
		head + "39%; discharging; 2:33 remaining present: true":      {39, false},
		head + "80%; charging; 0:40 remaining present: true":         {80, true},
		head + "100%; charged; 0:00 remaining present: true":         {100, false},
		head + "80%; AC attached; not charging present: true":        {80, false},
		head + "95%; finishing charge; 0:10 remaining present: true": {95, false},
		"Now drawing from 'AC Power'\n":                              nil,
	} {
		got := parsePmset(in)
		if (got == nil) != (want == nil) || got != nil && *got != *want {
			t.Errorf("parsePmset(%q) = %v, want %v", in, got, want)
		}
	}
}

func TestLinuxReadings(t *testing.T) {
	if d, err := parseProcUptime("350735.47 234388.90\n"); err != nil || d.Truncate(time.Second) != 350735*time.Second {
		t.Errorf("uptime = %v, %v", d, err)
	}
	file := func(s string) *fstest.MapFile { return &fstest.MapFile{Data: []byte(s)} }
	b, err := readPowerSupply(fstest.MapFS{
		"AC/online": file("1\n"), "hidpp_battery_0/capacity": file("5\n"),
		"BAT1/capacity": file("72\n"), "BAT1/status": file("Charging\n"),
	})
	if err != nil || b == nil || *b != (battery{72, true}) {
		t.Errorf("battery = %v, %v", b, err)
	}
	if b, err := readPowerSupply(fstest.MapFS{"AC/online": file("1\n")}); b != nil || err != nil {
		t.Errorf("without a battery: %v, %v", b, err)
	}
}

func TestReadsThisMachine(t *testing.T) {
	up, err := readUptime(t.Context())
	if err != nil || up <= 0 {
		t.Errorf("uptime = %v, %v", up, err)
	}
	if _, err := readBattery(t.Context()); err != nil {
		t.Errorf("battery: %v", err)
	}
}

// fakeSite serves the service list and records the last report.
func fakeSite(t *testing.T, services []service) (*site, *atomic.Pointer[checksReport]) {
	t.Helper()
	var last atomic.Pointer[checksReport]
	s := &site{key: "laptop-1", secret: "one"}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			json.NewEncoder(w).Encode(map[string]any{"services": services})
			return
		}
		body, _ := io.ReadAll(r.Body)
		if r.Header.Get("X-Status-Key") != s.key || r.Header.Get("X-Status-Signature") != sign(s.secret, body) {
			http.Error(w, "bad signature", http.StatusUnauthorized)
			return
		}
		var rep checksReport
		if err := json.Unmarshal(body, &rep); err != nil {
			t.Error(err)
		}
		last.Store(&rep)
	}))
	t.Cleanup(srv.Close)
	s.url = srv.URL
	return s, &last
}

func answering(t *testing.T, statuses ...int) string {
	t.Helper()
	var n atomic.Int64
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(statuses[min(int(n.Add(1)), len(statuses))-1])
	}))
	t.Cleanup(srv.Close)
	return srv.URL
}

func unreachable(t *testing.T) string {
	srv := httptest.NewServer(nil)
	srv.Close()
	return srv.URL
}

func TestCheckServices(t *testing.T) {
	retryPause = time.Millisecond
	s, last := fakeSite(t, []service{
		{"up", answering(t, 200)},
		{"blip", answering(t, 503, 200)},
		{"broken", answering(t, 500)},
		{"gone", unreachable(t)},
	})
	if err := checkServices(t.Context(), s); err != nil {
		t.Fatal(err)
	}
	rep := last.Load()
	if rep == nil || len(rep.Results) != 4 {
		t.Fatalf("report = %+v", rep)
	}
	for name, up := range map[string]bool{"up": true, "blip": true, "broken": false, "gone": false} {
		if got := rep.Results[name] != nil; got != up {
			t.Errorf("%s up = %v, want %v", name, got, up)
		}
	}
	if age := time.Since(time.UnixMilli(rep.At)); age < 0 || age > time.Minute {
		t.Errorf("report is dated %v ago", age)
	}
}

// A laptop without a network must not declare every service down.
func TestOfflineReportsNothing(t *testing.T) {
	retryPause = time.Millisecond
	s, last := fakeSite(t, []service{{"a", unreachable(t)}, {"b", unreachable(t)}})
	if err := checkServices(t.Context(), s); !errors.Is(err, errOffline) {
		t.Errorf("err = %v", err)
	}
	if last.Load() != nil {
		t.Error("reported anyway")
	}
}

func TestLostLeaseReportsNothing(t *testing.T) {
	retryPause = time.Minute
	s, last := fakeSite(t, []service{{"a", answering(t, 200)}, {"b", unreachable(t)}})
	ctx, cancel := context.WithCancelCause(t.Context())
	lost := errors.New("lease lost")
	time.AfterFunc(200*time.Millisecond, func() { cancel(lost) })
	if err := checkServices(ctx, s); !errors.Is(err, lost) {
		t.Errorf("err = %v", err)
	}
	if last.Load() != nil {
		t.Error("reported anyway")
	}
}

func TestRefusedReportIsAnError(t *testing.T) {
	s, _ := fakeSite(t, nil)
	bad := *s
	bad.secret = "wrong"
	if err := bad.report(t.Context(), checksReport{Type: "checks"}); err == nil {
		t.Error("a refused report must fail")
	}
}
