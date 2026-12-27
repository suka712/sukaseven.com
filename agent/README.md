# Status agent

Feeds sukaseven.com with the services' uptime history and how long three laptops
have been on. One small Go program with two jobs:

- `status-agent device` reports this laptop's uptime and battery, then exits.
  The site shows only the uptime.
- `status-agent checks` is a [Retsu](https://github.com/suka712/retsu) worker. It
  checks every service in `config/services.ts` and reports the results.

```
 Retsu cluster ── one job every 5 min ──▶ a worker on any laptop ──▶ services
                                                   │
 each laptop ── uptime, battery ──▶ POST /api/status/report ──▶ Redis
                                                   (signed)        │
 visitor ──────────────────────────▶ GET /api/status ◀─────────────┘
```

The laptops only make outgoing connections. Nothing listens on them for this.

## Decisions

**A repeated check counts once.** Retsu delivers a job at least once, so a check
can run twice. Each result is stored under its five-minute slot, and a repeat
replaces the first one. No lock or list of seen jobs is needed.

**Unknown is not down.** If the checks stop, services become "unknown" after 12
minutes, the history shows a gap, and the page goes back to checking for itself.

**An offline laptop accuses nobody.** If no service answers at all, the likely
cause is the laptop's own network. It reports nothing and the job is retried,
perhaps by another laptop. A real outage of everything would show as a gap.

**A laptop can only speak for itself.** Each has its own secret, and its identity
comes from the key that signed the report. The time is inside the signed body,
and reports more than five minutes old are refused.

**Only chosen names are public.** Anyone can see when each laptop is on, by choice.
Names come from `config/devices.ts`. Hostnames and addresses are never sent.

## Limits

- Retsu needs a majority. With one of three laptops off, another does the checks.
  With two off, checks stop until one is back.
- Response times include the laptop's own internet connection.
- A service is checked every five minutes. Shorter outages can be missed.
- Any laptop's key can report service checks. A stolen one could fake them.

## Setup

The site needs three variables. Until they are set, the panel works as it did
before, checking live on each visit.

| Variable | Value |
|---|---|
| `STATUS_REDIS_URL`, `STATUS_REDIS_TOKEN` | An Upstash Redis database's REST address and token |
| `STATUS_KEYS` | One secret per laptop: `{"laptop-1":"…","laptop-2":"…"}` |

`deploy/install.sh` makes the secrets and installs the agent as user services. Each
laptop must already run a Retsu node, whose token, CA and addresses it uses.

```sh
cp deploy/laptops.env.example deploy/laptops.env   # then edit; git ignores it
deploy/install.sh keys                             # STATUS_KEYS, for the site
deploy/install.sh                                  # once the site has all three
deploy/install.sh remove laptop-1                  # take it off a laptop
```

A laptop that is off is skipped; run it again when it is back. Each laptop sends one
report before its services start, so a wrong key stops the install there.

To run the agent some other way, set these:

| Variable | Value |
|---|---|
| `STATUS_URL` | `https://sukaseven.com` |
| `STATUS_KEY`, `STATUS_SECRET` | Its own id and secret from `STATUS_KEYS` |
| `RETSU_ADDRS`, `RETSU_TOKEN`, `RETSU_CA` | As for the `retsu` command. Only for `checks` |
| `STATUS_EVERY` | How often to check. Optional, `5m` by default |

## Tests

```sh
go test -race ./...     # here
pnpm test               # in the site's folder
```

`testdata/signature.json` is checked by both, so the two sides cannot drift apart.
