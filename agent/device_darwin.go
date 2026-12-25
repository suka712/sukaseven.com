package main

import (
	"context"
	"fmt"
	"os/exec"
	"time"
)

func readUptime(ctx context.Context) (time.Duration, error) {
	out, err := exec.CommandContext(ctx, "/usr/sbin/sysctl", "-n", "kern.boottime").Output()
	if err != nil {
		return 0, err
	}
	var sec int64
	if _, err := fmt.Sscanf(string(out), "{ sec = %d,", &sec); err != nil {
		return 0, fmt.Errorf("unexpected boot time %q", out)
	}
	return time.Since(time.Unix(sec, 0)), nil
}

func readBattery(ctx context.Context) (*battery, error) {
	out, err := exec.CommandContext(ctx, "/usr/bin/pmset", "-g", "batt").Output()
	if err != nil {
		return nil, err
	}
	return parsePmset(string(out)), nil
}
