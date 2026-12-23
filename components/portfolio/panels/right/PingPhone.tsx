"use client";

import { useState } from "react";
import { PanelHeader, CollapsibleContent } from "../../layout/PanelHeader";

export function PingPhone() {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sent" | "cooldown">("idle");
  const [collapsed, setCollapsed] = useState(false);

  const handlePing = () => {
    setStatus("sent");
    setTimeout(() => {
      setStatus("cooldown");
      setTimeout(() => {
        setStatus("idle");
        setMessage("");
      }, 5000);
    }, 1500);
  };

  return (
    <div className="px-4 py-3 flex flex-col">
      <PanelHeader
        title="Ping phone"
        tone="crimson"
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />
      <CollapsibleContent collapsed={collapsed}>
        <div className="mt-2.5 pb-1.5 pr-1">
          {status === "sent" ? (
            <div className="text-xs text-[#8cb8f8] font-mono">ping sent.</div>
          ) : status === "cooldown" ? (
            <div className="text-xs text-muted-foreground font-mono">
              cooldown — try again shortly
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                placeholder="optional note"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="deck-input h-8 flex-1 min-w-0 px-2.5 text-xs font-mono placeholder:text-[#626e87]"
              />
              {/* Signature oxblood/crimson mechanical action keycap */}
              <button
                type="button"
                onClick={handlePing}
                className="keycap-crimson h-8 px-3.5 text-xs font-mono font-semibold shrink-0 cursor-pointer"
              >
                PING
              </button>
            </div>
          )}
        </div>
      </CollapsibleContent>
    </div>
  );
}
