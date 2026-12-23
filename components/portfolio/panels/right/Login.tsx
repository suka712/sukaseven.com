"use client";

import { useEffect, useState } from "react";
import { LogIn, LogOut, ArrowUpRight } from "lucide-react";
import { PanelHeader, CollapsibleContent } from "../../layout/PanelHeader";

type Step = "login" | "authed";

export function Login() {
  const [step, setStep] = useState<Step>("login");
  const [email, setEmail] = useState("");
  const [passcode, setPasscode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        if (data.email) {
          setEmail(data.email);
          setStep("authed");
        }
      })
      .catch(() => setStep("login"));
  }, []);

  const login = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, passcode }),
      });
      if (!res.ok) throw new Error("Invalid credentials");
      const data = await res.json();
      if (data.email) setEmail(data.email);
      setPasscode("");
      setStep("authed");
    } catch {
      setError("invalid credentials");
      setPasscode("");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setEmail("");
      setPasscode("");
      setStep("login");
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login();
  };

  if (step === "authed") {
    return (
      <div className="px-4 py-3 flex flex-col">
        <PanelHeader
          title={email}
          tone="katana"
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
        />
        <CollapsibleContent collapsed={collapsed}>
          <div className="flex flex-col gap-2.5 mt-3 pb-1">
            <div className="grid grid-cols-2 gap-2">
              <a
                href="https://anyu.sukaseven.com"
                target="_blank"
                rel="noopener noreferrer"
                className="keycap-steel h-8 flex items-center justify-center gap-1 text-xs font-mono font-medium"
              >
                anyu
                <ArrowUpRight className="size-3" />
              </a>
              <a
                href="https://tldraw.sukaseven.com"
                target="_blank"
                rel="noopener noreferrer"
                className="keycap-steel h-8 flex items-center justify-center gap-1 text-xs font-mono font-medium"
              >
                tldraw
                <ArrowUpRight className="size-3" />
              </a>
            </div>
            <button
              type="button"
              onClick={logout}
              disabled={loading}
              className="keycap h-8 text-xs font-mono flex items-center justify-center gap-1.5 w-full cursor-pointer disabled:opacity-50"
            >
              <LogOut className="size-3" />
              sign out
            </button>
          </div>
        </CollapsibleContent>
      </div>
    );
  }

  return (
    <div className="px-4 py-3 flex flex-col">
      <PanelHeader
        title="Access"
        rightSlot={
          error ? (
            <span className="text-[10px] font-mono text-[#e05d6d]">{error}</span>
          ) : undefined
        }
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />
      <CollapsibleContent collapsed={collapsed}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 mt-2.5 pb-1.5 pr-1">
          <input
            placeholder="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="deck-input h-8 px-2.5 text-xs font-mono placeholder:text-[#626e87] w-full"
          />
          <input
            placeholder="passcode"
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            required
            className="deck-input h-8 px-2.5 text-xs font-mono placeholder:text-[#626e87] w-full"
          />
          <button
            type="submit"
            disabled={loading}
            className="keycap-steel h-8 text-xs font-mono font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <LogIn className="size-3" />
            {loading ? "authenticating…" : "sign in"}
          </button>
        </form>
      </CollapsibleContent>
    </div>
  );
}
