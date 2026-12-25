package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/suka712/retsu"
	"google.golang.org/grpc/credentials"
)

const queue, kind = "status", "check-services"

var (
	checker    = &http.Client{Timeout: 8 * time.Second}
	retryPause = 3 * time.Second
)

var errOffline = errors.New("no service answered, so this machine is probably offline")

type checksReport struct {
	Type    string            `json:"type"`
	At      int64             `json:"at"`
	Results map[string]*int64 `json:"results"` // milliseconds, or null when down
}

// check asks for url and returns how long the answer took. answered is false if
// nothing came back at all, as opposed to an error page.
func check(ctx context.Context, url string) (ms int64, up, answered bool) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return 0, false, false
	}
	start := time.Now()
	res, err := checker.Do(req)
	if err != nil {
		return 0, false, false
	}
	ms = time.Since(start).Milliseconds()
	io.CopyN(io.Discard, res.Body, 64<<10)
	res.Body.Close()
	return ms, res.StatusCode >= 200 && res.StatusCode < 300, true
}

// checkServices checks everything once and reports it. An error makes Retsu run
// the job again, perhaps on another machine.
func checkServices(ctx context.Context, s *site) error {
	list, err := s.services(ctx)
	if err != nil {
		return err
	}
	var (
		wg       sync.WaitGroup
		mu       sync.Mutex
		answers  int
		measured = map[string]*int64{}
	)
	for _, svc := range list {
		wg.Go(func() {
			ms, up, answered := check(ctx, svc.URL)
			if !up {
				// A service is down only if it fails twice.
				select {
				case <-time.After(retryPause):
				case <-ctx.Done():
				}
				ms, up, answered = check(ctx, svc.URL)
			}
			mu.Lock()
			defer mu.Unlock()
			if answered {
				answers++
			}
			measured[svc.Name] = nil
			if up {
				measured[svc.Name] = &ms
			}
		})
	}
	wg.Wait()
	// The lease was lost or the worker is stopping: these results mean nothing.
	if ctx.Err() != nil {
		return context.Cause(ctx)
	}
	if answers == 0 {
		return errOffline
	}
	return s.report(ctx, checksReport{Type: "checks", At: time.Now().UnixMilli(), Results: measured})
}

func dialRetsu() (*retsu.Client, error) {
	addrs := os.Getenv("RETSU_ADDRS")
	if addrs == "" {
		return nil, errors.New("set RETSU_ADDRS")
	}
	var opts []retsu.Option
	if t := os.Getenv("RETSU_TOKEN"); t != "" {
		opts = append(opts, retsu.WithToken(t))
	}
	if ca := os.Getenv("RETSU_CA"); ca != "" {
		creds, err := credentials.NewClientTLSFromFile(ca, "")
		if err != nil {
			return nil, fmt.Errorf("RETSU_CA: %w", err)
		}
		opts = append(opts, retsu.WithTLS(creds))
	}
	return retsu.Dial(strings.Split(addrs, ","), opts...)
}

// runChecks registers the schedule and works on its jobs until ctx ends. Run it
// on every machine: the cluster fires each tick once, and one worker gets it.
func runChecks(ctx context.Context, s *site) error {
	c, err := dialRetsu()
	if err != nil {
		return err
	}
	defer c.Close()

	every := os.Getenv("STATUS_EVERY")
	if every == "" {
		every = "5m"
	}
	for {
		attempt, cancel := context.WithTimeout(ctx, 30*time.Second)
		_, err = c.PutSchedule(attempt, retsu.Schedule{
			Name: kind, Cron: "@every " + every, SkipIfRunning: true,
			Job: retsu.Job{Queue: queue, Kind: kind, MaxAttempts: 3},
		})
		cancel()
		if err == nil {
			break
		}
		// Most likely too few machines are awake for the cluster to agree.
		slog.Warn("cannot register the schedule yet", "err", err)
		select {
		case <-time.After(30 * time.Second):
		case <-ctx.Done():
			return nil
		}
	}

	w := &retsu.Worker{Client: c, Queue: queue, Name: s.key, Concurrency: 1, Handler: retsu.Kinds(map[string]retsu.Handler{
		kind: func(ctx context.Context, t *retsu.Task) error {
			err := checkServices(ctx, s)
			slog.Info("checked services", "job", t.ID, "attempt", t.Attempt, "err", err)
			return err
		},
	})}
	return w.Run(ctx)
}
