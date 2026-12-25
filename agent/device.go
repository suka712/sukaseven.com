package main

import (
	"context"
	"fmt"
	"time"
)

type battery struct {
	Percent  int  `json:"percent"`
	Charging bool `json:"charging"`
}

type deviceReport struct {
	Type          string   `json:"type"`
	At            int64    `json:"at"`
	UptimeSeconds int64    `json:"uptimeSeconds"`
	Battery       *battery `json:"battery"` // nil on a machine without one
}

func reportDevice(ctx context.Context, s *site) error {
	up, err := readUptime(ctx)
	if err != nil {
		return fmt.Errorf("uptime: %w", err)
	}
	b, err := readBattery(ctx)
	if err != nil {
		return fmt.Errorf("battery: %w", err)
	}
	return s.report(ctx, deviceReport{Type: "device", At: time.Now().UnixMilli(), UptimeSeconds: int64(up.Seconds()), Battery: b})
}
