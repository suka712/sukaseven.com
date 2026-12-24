import { Figure, Sequence } from "./figures";

export function AgentSequence() {
  return (
    <Sequence
      id="agent"
      lanes={["You", "KatanaID", "Agent", "Calendar"]}
      messages={[
        { from: 0, to: 1, label: "1. grant" },
        { from: 2, to: 1, label: "2. trade the grant" },
        { from: 1, to: 2, label: "5-minute token" },
        { from: 2, to: 3, label: "call, with token" },
        { from: 3, to: 3, label: "3. checks it locally" },
        { from: 0, to: 1, label: "4. revoke", alert: true },
        { from: 1, to: 3, label: "this token is revoked", alert: true },
        { from: 3, to: 3, label: "refuses it from now on", alert: true },
      ]}
      alt="You grant an agent access at KatanaID. The agent trades the grant for a five-minute token and calls the calendar with it. The calendar checks the token locally. When you revoke, KatanaID tells the calendar, which refuses the token from then on."
      caption="One grant, one token, one revocation. The calendar never calls KatanaID to check a token."
    />
  );
}

const claims = [
  { claim: "sub", value: '"<user id>"', meaning: "The person it acts for" },
  { claim: "act", value: '{ "sub": "scheduler-7" }', meaning: "The agent that is calling" },
  { claim: "aud", value: '"calendar"', meaning: "The only tool that may accept it" },
  { claim: "scope", value: '"events:create"', meaning: "What it may do there" },
  { claim: "task_id", value: '"book-standup"', meaning: "The task it was issued for" },
  { claim: "exp", value: "iat + 300", meaning: "Five minutes after it was issued" },
];

export function DecodedToken() {
  return (
    <Figure caption="The main fields of a decoded token. It is a JWT signed with Ed25519, so changing any field breaks the signature.">
      <dl className="work-claims">
        {claims.map((c) => (
          <div key={c.claim}>
            <dt>
              <span>{c.claim}</span> {c.value}
            </dt>
            <dd>{c.meaning}</dd>
          </div>
        ))}
      </dl>
    </Figure>
  );
}

const runs = [
  { name: "Before the fix", sent: 15_000_000, stored: 11_441_129 },
  { name: "After the fix", sent: 150_000_000, stored: 150_000_000 },
];
const count = (n: number) => n.toLocaleString("en-US");

export function AuditChart() {
  return (
    <Figure caption="Share of audit events that reached the database. The later run, at 250,000 events a second, was ten times larger, so the bars show shares, not totals.">
      <div className="flex flex-col gap-5">
        {runs.map((run) => {
          const missing = run.sent - run.stored;
          const share = (run.stored / run.sent) * 100;
          return (
            <div key={run.name}>
              <div className="flex flex-wrap justify-between gap-x-4 text-[13px] mb-1.5">
                <span className="font-semibold text-[#e6ecf7]">{run.name}</span>
                <span className="text-[#95aacb]">{count(run.sent)} sent</span>
              </div>
              <div className="flex gap-[2px] h-5" aria-hidden="true">
                <div
                  className="bg-[#5b8fe0] rounded-r-[4px]"
                  style={{ width: `${share}%` }}
                  title={`${count(run.stored)} stored (${share.toFixed(1)}%)`}
                />
                {missing > 0 && (
                  <div
                    className="bg-[#d45565] rounded-r-[4px] flex-1"
                    title={`${count(missing)} never stored (${(100 - share).toFixed(1)}%)`}
                  />
                )}
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 text-[13px] mt-1.5 text-[#cedbf0]">
                <span className="inline-flex items-center gap-1.5">
                  <i className="size-2 rounded-[2px] bg-[#5b8fe0]" />
                  {count(run.stored)} stored
                </span>
                <span className="inline-flex items-center gap-1.5">
                  {missing > 0 && <i className="size-2 rounded-[2px] bg-[#d45565]" />}
                  {missing > 0 ? `${count(missing)} never stored` : "none missing"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Figure>
  );
}
