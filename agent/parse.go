package main

import (
	"errors"
	"io/fs"
	"path"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// The parsers are built on every system so that all of them are tested on any.

var pmsetBattery = regexp.MustCompile(`InternalBattery.*?(\d+)%; ([^;]+);`)

// parsePmset reads macOS's `pmset -g batt`. It returns nil without a battery.
func parsePmset(out string) *battery {
	m := pmsetBattery.FindStringSubmatch(out)
	if m == nil {
		return nil
	}
	percent, _ := strconv.Atoi(m[1])
	return &battery{Percent: min(percent, 100), Charging: m[2] == "charging"}
}

// parseProcUptime reads Linux's /proc/uptime.
func parseProcUptime(s string) (time.Duration, error) {
	first, _, _ := strings.Cut(s, " ")
	sec, err := strconv.ParseFloat(strings.TrimSpace(first), 64)
	if err != nil {
		return 0, err
	}
	return time.Duration(sec * float64(time.Second)), nil
}

// readPowerSupply reads Linux's /sys/class/power_supply. It returns nil without
// a battery, and ignores those of mice and other peripherals.
func readPowerSupply(dir fs.FS) (*battery, error) {
	names, err := fs.Glob(dir, "BAT*")
	if err != nil || len(names) == 0 {
		return nil, err
	}
	capacity, err := fs.ReadFile(dir, path.Join(names[0], "capacity"))
	if err != nil {
		return nil, err
	}
	percent, err := strconv.Atoi(strings.TrimSpace(string(capacity)))
	if err != nil {
		return nil, err
	}
	status, err := fs.ReadFile(dir, path.Join(names[0], "status"))
	if err != nil && !errors.Is(err, fs.ErrNotExist) {
		return nil, err
	}
	return &battery{Percent: max(0, min(percent, 100)), Charging: strings.TrimSpace(string(status)) == "Charging"}, nil
}
