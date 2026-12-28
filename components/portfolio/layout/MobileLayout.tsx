"use client";

import { Home, FolderOpen, Activity, LayoutGrid } from "lucide-react";

export type MobileTab = "home" | "browse" | "feed" | "info";

interface MobileLayoutProps {
  tabs: React.ReactNode;
  personalStats: React.ReactNode;
  central: React.ReactNode;
  leftFileTree: React.ReactNode;
  leftListening: React.ReactNode;
  leftLinks: React.ReactNode;
  leftDiff: React.ReactNode;
  rightLogin: React.ReactNode;
  rightTaskBoard: React.ReactNode;
  rightWeather: React.ReactNode;
  rightPing: React.ReactNode;
  healthPanel: React.ReactNode;
  statsTerminal: React.ReactNode;
  osStats: React.ReactNode;
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
}

const NAV_ITEMS: {
  id: MobileTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "home", label: "Read", icon: Home },
  { id: "browse", label: "Files", icon: FolderOpen },
  { id: "feed", label: "Feed", icon: Activity },
  { id: "info", label: "Deck", icon: LayoutGrid },
];

export function MobileLayout({
  tabs,
  personalStats,
  central,
  leftFileTree,
  leftListening,
  leftLinks,
  leftDiff,
  rightLogin,
  rightTaskBoard,
  rightWeather,
  rightPing,
  healthPanel,
  statsTerminal,
  osStats,
  activeTab,
  onTabChange,
}: MobileLayoutProps) {
  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return (
          <div className="deck-tile-katana flex-1 min-h-0">
            <div className="overflow-hidden h-full deck-inner">{central}</div>
          </div>
        );

      case "browse":
        return (
          <div className="flex flex-col gap-3 flex-1 min-h-0">
            <div className="deck-tile flex-1 min-h-0">
              <div className="overflow-hidden h-full deck-inner">
                {leftFileTree}
              </div>
            </div>
            <div className="deck-tile shrink-0">
              <div className="overflow-hidden deck-inner">{leftLinks}</div>
            </div>
          </div>
        );

      case "feed":
        return (
          <div className="flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto scrollbar-panel mobile-scroll-container pb-2">
            <div className="deck-tile shrink-0">
              <div className="overflow-hidden deck-inner">{leftListening}</div>
            </div>
            <div className="deck-tile min-h-64 shrink-0">
              <div className="overflow-hidden h-full deck-inner">
                {rightTaskBoard}
              </div>
            </div>
            <div className="deck-tile shrink-0">
              <div className="overflow-hidden deck-inner">{leftDiff}</div>
            </div>
          </div>
        );

      case "info":
        return (
          <div className="flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto scrollbar-panel mobile-scroll-container pb-2">
            <div className="shrink-0">{osStats}</div>
            {personalStats}
            <div className="deck-tile shrink-0">
              <div className="overflow-hidden deck-inner">{rightWeather}</div>
            </div>
            <div className="deck-tile min-h-52 shrink-0">
              <div className="overflow-hidden h-full deck-inner">
                {healthPanel}
              </div>
            </div>
            <div className="deck-tile min-h-52 shrink-0">
              <div className="overflow-hidden h-full deck-inner">
                {statsTerminal}
              </div>
            </div>
            <div className="deck-tile shrink-0">
              <div className="overflow-hidden deck-inner">{rightLogin}</div>
            </div>
            <div className="deck-tile shrink-0">
              <div className="overflow-hidden deck-inner">{rightPing}</div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full p-2.5 pb-3 gap-3">
      {/* Top keycap tabs */}
      <div className="shrink-0 min-w-0 overflow-x-auto pb-1">{tabs}</div>

      {/* Main module area */}
      <div key={activeTab} className="flex-1 min-h-0 flex flex-col pb-1 deck-enter">
        {renderContent()}
      </div>

      {/* Tactile bottom navigation deck */}
      <nav className="shrink-0 deck-strip px-2 py-1.5">
        <div className="grid grid-cols-4 gap-2 mobile-nav-safe-area">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 cursor-pointer ${
                  active ? "keycap-ice font-semibold" : "keycap"
                }`}
              >
                <Icon className="size-4" />
                <span className="text-[10px] font-mono uppercase tracking-wider">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
