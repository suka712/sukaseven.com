import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { handleReport, handleStatus, type StatusDeps } from "./handlers.ts";
import { sign, verify } from "./signature.ts";
import { SLOT_MS, type StatusView } from "./status.ts";
import { redisStore } from "./store.ts";

const NOW = Date.UTC(2026, 0, 2, 12, 1);
const MIN = 60_000;
const HOUR = 60 * MIN;
const services = [
  { name: "A", url: "https://a.example" },
  { name: "B", url: "https://b.example" },
];

/** Answers the few Redis commands the store uses, in Upstash's reply format. */
function fakeRedis() {
  const hashes = new Map<string, Map<string, string>>();
  const expiries = new Map<string, number>();
  const run = ([cmd, key, ...args]: (string | number)[]) => {
    const hash = hashes.get(String(key)) ?? new Map<string, string>();
    switch (cmd) {
      case "HSET":
        hashes.set(String(key), hash.set(String(args[0]), String(args[1])));
        return { result: 1 };
      case "EXPIRE":
        expiries.set(String(key), Number(args[0]));
        return { result: 1 };
      case "HVALS":
        return { result: [...hash.values()] };
      case "HGETALL":
        return { result: [...hash].flat() };
      default:
        return { error: `ERR unknown command ${cmd}` };
    }
  };
  const fetcher = (async (url: string, init: RequestInit) => {
    assert.equal(url, "https://redis.example/pipeline");
    assert.equal(new Headers(init.headers).get("authorization"), "Bearer token");
    return Response.json(JSON.parse(String(init.body)).map(run));
  }) as unknown as typeof fetch;
  return { hashes, expiries, store: redisStore("https://redis.example/", "token", fetcher) };
}

function setup(overrides: Partial<StatusDeps> = {}) {
  const redis = fakeRedis();
  let now = NOW;
  const deps: StatusDeps = {
    store: redis.store,
    keys: { "laptop-1": "one", "laptop-2": "two" },
    services,
    devices: [
      { id: "laptop-1", name: "Laptop 1" },
      { id: "laptop-2", name: "Laptop 2" },
    ],
    now: () => now,
    ...overrides,
  };
  const send = async (report: object, { key = "laptop-1", secret = "one", tamper = "" } = {}) => {
    const body = JSON.stringify(report);
    const res = await handleReport(
      new Request("https://site.example/api/status/report", {
        method: "POST",
        headers: { "x-status-key": key, "x-status-signature": sign(secret, body) },
        body: body + tamper,
      }),
      deps
    );
    return res.status;
  };
  const view = async () => (await (await handleStatus(deps)).json()) as StatusView;
  return { redis, send, view, setNow: (t: number) => (now = t) };
}

const checks = (at: number, a: number | null, b: number | null = 10) => ({
  type: "checks",
  at,
  results: { A: a, B: b },
});

test("signature matches the one the Go agent is tested against", () => {
  const f = JSON.parse(readFileSync(new URL("../../agent/testdata/signature.json", import.meta.url), "utf8"));
  assert.equal(sign(f.secret, f.body), f.signature);
  assert.ok(verify(f.secret, f.body, f.signature));
  assert.ok(!verify(f.secret, f.body + " ", f.signature));
  assert.ok(!verify(f.secret, f.body, ""));
});

test("a check delivered twice counts once", async () => {
  const { send, view, setNow } = setup();
  assert.equal(await send(checks(NOW, 40)), 200);
  setNow(NOW + 30_000);
  assert.equal(await send(checks(NOW + 30_000, 55), { key: "laptop-2", secret: "two" }), 200);
  const [a] = (await view()).services;
  assert.deepEqual([a.checks, a.upChecks, a.latency, a.state], [1, 1, 55, "up"]);
});

test("reports that are unsigned, altered or from an unknown sender are refused", async () => {
  const { send, redis } = setup();
  assert.equal(await send(checks(NOW, 40), { secret: "wrong" }), 401);
  assert.equal(await send(checks(NOW, 40), { tamper: " " }), 401);
  assert.equal(await send(checks(NOW, 40), { key: "stranger" }), 401);
  assert.equal(await send(checks(NOW, 40), { key: "constructor", secret: "" }), 401);
  assert.equal(await send(checks(NOW, 40), { key: "laptop-2" }), 401);
  assert.equal(redis.hashes.size, 0);
});

test("an old report cannot be replayed", async () => {
  const { send, setNow, redis } = setup();
  setNow(NOW + SLOT_MS + 1);
  assert.equal(await send(checks(NOW, 40)), 409);
  setNow(NOW - SLOT_MS - 1);
  assert.equal(await send(checks(NOW, 40)), 409);
  assert.equal(redis.hashes.size, 0);
});

test("malformed reports are refused", async () => {
  const { send } = setup();
  const device = { type: "device", at: NOW, uptimeSeconds: 1, battery: null };
  for (const bad of [
    {},
    { type: "checks", at: NOW },
    { type: "checks", at: NOW, results: { Unknown: 1 } },
    checks(NOW, -1),
    { ...device, uptimeSeconds: "1" },
    { ...device, battery: { percent: 101, charging: true } },
    { ...device, at: "now" },
  ]) {
    assert.equal(await send(bad), 400, JSON.stringify(bad));
  }
  assert.equal(await send({ ...device, note: "x".repeat(9000) }), 413);
});

test("a device can only report for itself, and only its public name is shown", async () => {
  const { send, view } = setup();
  const report = { type: "device", at: NOW, uptimeSeconds: 7200, battery: { percent: 39.4, charging: false } };
  assert.equal(await send({ ...report, id: "laptop-2", hostname: "secret-host" }), 200);
  const { devices } = await view();
  assert.deepEqual(devices, [
    { name: "Laptop 1", online: true, seenAt: NOW, uptimeSeconds: 7200, battery: { percent: 39, charging: false } },
  ]);
});

test("a silent device is offline, and its last battery level is not shown as current", async () => {
  const { send, view, setNow } = setup();
  await send({ type: "device", at: NOW, uptimeSeconds: 7200, battery: { percent: 39, charging: false } });
  setNow(NOW + HOUR);
  const [d] = (await view()).devices;
  assert.deepEqual([d.online, d.seenAt, d.uptimeSeconds, d.battery], [false, NOW, null, null]);
});

test("when checks stop, services are unknown and not down", async () => {
  const { send, view, setNow } = setup();
  await send(checks(NOW, 40, null));
  assert.deepEqual((await view()).services.map((s) => s.state), ["up", "down"]);
  setNow(NOW + HOUR);
  const status = await view();
  assert.deepEqual(status.services.map((s) => s.state), ["unknown", "unknown"]);
  assert.deepEqual([status.recording, status.fresh, status.checkedAt], [true, false, NOW]);
});

test("one failed check marks its hour, gaps stay gaps, and a day is the limit", async () => {
  const { send, view, setNow } = setup();
  const at = async (t: number, a: number | null) => {
    setNow(t);
    assert.equal(await send(checks(t, a)), 200);
  };
  await at(NOW - 25 * HOUR, null);
  await at(NOW - 23 * HOUR - 30 * MIN, 40);
  await at(NOW - 2 * HOUR - 30 * MIN, null);
  await at(NOW - 2 * HOUR - 20 * MIN, 40);
  await at(NOW, 40);
  const [a] = (await view()).services;
  assert.equal(a.hours.length, 24);
  assert.deepEqual([a.hours[0], a.hours[1], a.hours[21], a.hours[22], a.hours[23]], ["up", "none", "down", "none", "up"]);
  assert.deepEqual([a.checks, a.upChecks], [4, 3]);
});

test("history expires", async () => {
  const { send, redis } = setup();
  await send(checks(NOW, 40));
  assert.deepEqual([...redis.expiries], [["status:checks:2026-01-02", 8 * 86_400]]);
});

test("without a store, or with a broken one, the services are still listed", async () => {
  const error = console.error;
  console.error = () => {};
  try {
    const broken = redisStore("https://redis.example", "token", async () => new Response("", { status: 500 }));
    for (const store of [null, broken]) {
      const { view, send } = setup({ store });
      const status = await view();
      assert.equal(status.recording, false);
      assert.deepEqual(status.services.map((s) => [s.name, s.url, s.state]), [
        ["A", "https://a.example", "unknown"],
        ["B", "https://b.example", "unknown"],
      ]);
      assert.equal(await send(checks(NOW, 40)), store ? 502 : 503);
    }
  } finally {
    console.error = error;
  }
});
