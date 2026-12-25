package main

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

var api = &http.Client{Timeout: 10 * time.Second}

// site is where reports go, and who this machine is to it.
type site struct{ url, key, secret string }

func sign(secret string, body []byte) string {
	m := hmac.New(sha256.New, []byte(secret))
	m.Write(body)
	return hex.EncodeToString(m.Sum(nil))
}

func (s *site) report(ctx context.Context, v any) error {
	body, err := json.Marshal(v)
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, s.url+"/api/status/report", bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Status-Key", s.key)
	req.Header.Set("X-Status-Signature", sign(s.secret, body))
	res, err := api.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		msg, _ := io.ReadAll(io.LimitReader(res.Body, 300))
		return fmt.Errorf("report refused: %s: %s", res.Status, bytes.TrimSpace(msg))
	}
	return nil
}

type service struct{ Name, URL string }

// services asks the site what to check, so that its config stays the only list.
func (s *site) services(ctx context.Context) ([]service, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, s.url+"/api/status", nil)
	if err != nil {
		return nil, err
	}
	res, err := api.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("list services: %s", res.Status)
	}
	var v struct{ Services []service }
	if err := json.NewDecoder(io.LimitReader(res.Body, 1<<20)).Decode(&v); err != nil {
		return nil, fmt.Errorf("list services: %w", err)
	}
	return v.Services, nil
}
