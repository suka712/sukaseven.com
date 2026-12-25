// Command status-agent feeds the status panel on sukaseven.com.
//
//	status-agent device   report this machine's uptime and battery once
//	status-agent checks   run as a Retsu worker that checks the services
//
// It only makes outgoing connections. See README.md.
package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx, os.Args[1:]); err != nil {
		log.Fatalf("status-agent: %v", err)
	}
}

func run(ctx context.Context, args []string) error {
	if len(args) != 1 {
		return errors.New("usage: status-agent device|checks")
	}
	s, err := siteFromEnv()
	if err != nil {
		return err
	}
	switch args[0] {
	case "device":
		ctx, cancel := context.WithTimeout(ctx, 30*time.Second)
		defer cancel()
		return reportDevice(ctx, s)
	case "checks":
		return runChecks(ctx, s)
	}
	return fmt.Errorf("unknown command %q", args[0])
}

func siteFromEnv() (*site, error) {
	s := &site{url: strings.TrimRight(os.Getenv("STATUS_URL"), "/"), key: os.Getenv("STATUS_KEY"), secret: os.Getenv("STATUS_SECRET")}
	if s.url == "" || s.key == "" || s.secret == "" {
		return nil, errors.New("set STATUS_URL, STATUS_KEY and STATUS_SECRET")
	}
	return s, nil
}
