package main

import (
	"context"
	"os"
	"time"
)

func readUptime(context.Context) (time.Duration, error) {
	b, err := os.ReadFile("/proc/uptime")
	if err != nil {
		return 0, err
	}
	return parseProcUptime(string(b))
}

func readBattery(context.Context) (*battery, error) {
	return readPowerSupply(os.DirFS("/sys/class/power_supply"))
}
