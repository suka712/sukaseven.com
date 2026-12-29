"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from "lucide-react";
import { MobileLayout, type MobileTab } from "./MobileLayout";

type CollapsibleSection = "left" | "right";

interface GridLayoutProps {
  osStats: React.ReactNode;
  tabs: React.ReactNode;
  personalStats: React.ReactNode;
  lastActive: React.ReactNode;
  leftFileTree: React.ReactNode;
  leftDiff: React.ReactNode;
  leftListening: React.ReactNode;
  leftLinks: React.ReactNode;
  central: React.ReactNode;
  /** Skips the main panel's wait in the intro, for visitors who came to read one page. */
  showCentralFirst: boolean;
  rightLogin: React.ReactNode;
  rightTaskBoard: React.ReactNode;
  rightWeather: React.ReactNode;
  rightPing: React.ReactNode;
  navTerminal: React.ReactNode;
  healthPanel: React.ReactNode;
  statsTerminal: React.ReactNode;
  bottomGuide: React.ReactNode;
  collapsedSections: Set<CollapsibleSection>;
  onToggleSection: (section: CollapsibleSection) => void;
  mobileTab: MobileTab;
  onMobileTabChange: (tab: MobileTab) => void;
}

function CollapsedRail({
  section,
  label,
  onExpand,
}: {
  section: "left" | "right";
  label: string;
  onExpand: () => void;
}) {
  const isLeft = section === "left";

  return (
    <button
      type="button"
      onClick={onExpand}
      title={`Expand ${label.toLowerCase()}`}
      aria-label={`Expand ${label.toLowerCase()}`}
      className="h-full w-full deck-tile rail-fade-in flex flex-col items-center py-3.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer group"
    >
      <span className="flex items-center justify-center size-7 rounded-md text-[#82b0f2] group-hover:bg-surface-hover transition-colors shrink-0">
        {isLeft ? (
          <PanelLeftOpen className="size-4" />
        ) : (
          <PanelRightOpen className="size-4" />
        )}
      </span>

      <div className="flex-1 flex flex-col items-center justify-center gap-2.5 min-h-0">
        <span className="size-1 rounded-full bg-[#4d6894] group-hover:bg-[#82b0f2] transition-colors" />
        <span className="w-px h-3 bg-[#242c3f]" />
        <span
          className="text-[11px] font-mono uppercase tracking-[0.14em] font-medium text-[#7e8ba6] group-hover:text-foreground transition-colors"
          style={{ writingMode: "vertical-rl" }}
        >
          {label}
        </span>
      </div>
    </button>
  );
}

export const GridLayout = ({
  osStats,
  tabs,
  personalStats,
  lastActive,
  leftFileTree,
  leftDiff,
  leftListening,
  leftLinks,
  central,
  showCentralFirst,
  rightLogin,
  rightTaskBoard,
  rightWeather,
  rightPing,
  navTerminal,
  healthPanel,
  statsTerminal,
  bottomGuide,
  collapsedSections,
  onToggleSection,
  mobileTab,
  onMobileTabChange,
}: GridLayoutProps) => {
  const leftCollapsed = collapsedSections.has("left");
  const rightCollapsed = collapsedSections.has("right");

  const [leftWidth, setLeftWidth] = useState(268);
  const [viewportWidth, setViewportWidth] = useState(1440);
  const [dragging, setDragging] = useState(false);
  const [bootComplete, setBootComplete] = useState(false);
  const isResizing = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => setBootComplete(true), 5500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    setDragging(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizing.current) {
        const newWidth = e.clientX - 14;
        setLeftWidth(Math.max(216, Math.min(390, newWidth)));
      }
    };

    const handleMouseUp = () => {
      if (!isResizing.current) return;
      isResizing.current = false;
      setDragging(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const isMobile = viewportWidth < 640;

  // Explicit pixel widths so CSS grid-template-columns animates smoothly on collapse/expand
  const rightExpandedWidth = Math.round(
    Math.max(244, Math.min(286, viewportWidth * 0.195))
  );
  const leftCol = leftCollapsed ? "44px" : `${leftWidth}px`;
  const rightCol = rightCollapsed ? "44px" : `${rightExpandedWidth}px`;
  const bottomBarHeight = viewportWidth >= 1024 ? "h-56" : "h-48";

  if (isMobile) {
    return (
      <div className="h-full w-full overflow-hidden">
        <MobileLayout
          tabs={tabs}
          personalStats={personalStats}
          central={central}
          leftFileTree={leftFileTree}
          leftListening={leftListening}
          leftLinks={leftLinks}
          leftDiff={leftDiff}
          rightLogin={rightLogin}
          rightTaskBoard={rightTaskBoard}
          rightWeather={rightWeather}
          rightPing={rightPing}
          healthPanel={healthPanel}
          statsTerminal={statsTerminal}
          osStats={osStats}
          activeTab={mobileTab}
          onTabChange={onMobileTabChange}
        />
      </div>
    );
  }

  // ─── Desktop Symmetric 3-Column Modular Hardware Deck ────────
  return (
    <div
      className={`h-full w-full overflow-hidden p-3.5 pr-4 pb-5 grid gap-4 ${
        dragging
          ? ""
          : "transition-[grid-template-columns] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
      }`}
      style={{
        gridTemplateColumns: `${leftCol} minmax(0, 1fr) ${rightCol}`,
        gridTemplateRows: "2.75rem minmax(0, 1fr) auto",
      }}
    >
      {/* ── Left Rail (Rows 1–3, full height) ─────────────────── */}
      <aside className="row-span-3 relative min-h-0 min-w-0">
        {leftCollapsed ? (
          <CollapsedRail
            section="left"
            label="Explorer"
            onExpand={() => onToggleSection("left")}
          />
        ) : (
          <div className={`h-full flex flex-col gap-4 min-h-0 ${bootComplete ? "rail-fade-in" : ""}`}>
            {/* Top row: outer collapse key + OS telemetry strip */}
            <div className="h-11 flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSection("left")}
                title="Collapse explorer"
                aria-label="Collapse explorer"
                className="keycap size-11 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <PanelLeftClose className="size-4" />
              </button>
              <div className="flex-1 min-w-0">{osStats}</div>
            </div>

            <div
              className={`deck-tile flex-1 min-h-0 ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "1000ms" }}
            >
              <div className="overflow-hidden h-full deck-inner">{leftFileTree}</div>
            </div>

            <div
              className={`deck-tile shrink-0 ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "1800ms" }}
            >
              <div className="overflow-hidden deck-inner">{leftDiff}</div>
            </div>

            <div
              className={`deck-tile shrink-0 ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "2600ms" }}
            >
              <div className="overflow-hidden deck-inner">{leftListening}</div>
            </div>

            <div
              className={`deck-tile shrink-0 ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "3000ms" }}
            >
              <div className="overflow-hidden deck-inner">{leftLinks}</div>
            </div>

            <div
              className={`deck-tile shrink-0 ${bottomBarHeight} ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "4000ms" }}
            >
              <div className="overflow-hidden h-full deck-inner">{healthPanel}</div>
            </div>
          </div>
        )}

        {/* Precision resize handle when expanded */}
        {!leftCollapsed && (
          <div
            onMouseDown={handleMouseDown}
            className="absolute -right-4 top-0 w-4 h-full cursor-col-resize flex items-center justify-center group z-20"
          >
            <div className="w-0.5 h-16 rounded-full bg-transparent group-hover:bg-[#82b0f2] transition-colors duration-150" />
          </div>
        )}
      </aside>

      {/* ── Center Row 1: links, then uptime and age ── */}
      <header className="@container/topbar h-11 min-w-0 flex gap-2.5">
        {tabs}
        {personalStats}
      </header>

      {/* ── Right Rail (Rows 1–3, full height — mirrors Left) ─── */}
      <aside className="row-span-3 min-h-0 min-w-0">
        {rightCollapsed ? (
          <CollapsedRail
            section="right"
            label="Telemetry"
            onExpand={() => onToggleSection("right")}
          />
        ) : (
          <div className={`h-full flex flex-col gap-4 min-h-0 ${bootComplete ? "rail-fade-in" : ""}`}>
            {/* Top row: Last Active strip + outer collapse key (exact mirror of Left) */}
            <div className="h-11 flex items-center gap-2.5 shrink-0">
              <div className="flex-1 min-w-0">{lastActive}</div>
              <button
                type="button"
                onClick={() => onToggleSection("right")}
                title="Collapse telemetry"
                aria-label="Collapse telemetry"
                className="keycap size-11 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <PanelRightClose className="size-4" />
              </button>
            </div>

            <div
              className={`deck-tile shrink-0 ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "1000ms" }}
            >
              <div className="overflow-hidden deck-inner">{rightLogin}</div>
            </div>

            <div
              className={`deck-tile flex-1 min-h-0 ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "2000ms" }}
            >
              <div className="overflow-hidden h-full deck-inner">{rightTaskBoard}</div>
            </div>

            <div
              className={`deck-tile shrink-0 ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "3000ms" }}
            >
              <div className="overflow-hidden deck-inner">{rightWeather}</div>
            </div>

            <div
              className={`deck-tile shrink-0 ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "4000ms" }}
            >
              <div className="overflow-hidden deck-inner">{rightPing}</div>
            </div>

            <div
              className={`deck-tile shrink-0 ${bottomBarHeight} ${bootComplete ? "" : "card-enter"}`}
              style={bootComplete ? undefined : { animationDelay: "3000ms" }}
            >
              <div className="overflow-hidden h-full deck-inner">{bottomGuide}</div>
            </div>
          </div>
        )}
      </aside>

      {/* ── Center Row 2: Katana Anodized Hero Plate ───────────── */}
      <main
        className="deck-tile-katana card-enter min-h-0 min-w-0"
        style={{ animationDelay: showCentralFirst ? "0ms" : "5000ms" }}
      >
        <div className="overflow-hidden h-full deck-inner">{central}</div>
      </main>

      {/* ── Center Row 3: Terminal + Contributions Modules ─────── */}
      <section className={`flex gap-4 min-w-0 ${bottomBarHeight}`}>
        <div
          className="deck-tile card-enter w-[36%] min-w-[210px]"
          style={{ animationDelay: "1000ms" }}
        >
          <div className="overflow-hidden h-full deck-inner">{navTerminal}</div>
        </div>
        <div
          className="deck-tile card-enter flex-1 min-w-0"
          style={{ animationDelay: "2000ms" }}
        >
          <div className="overflow-hidden h-full deck-inner">{statsTerminal}</div>
        </div>
      </section>
    </div>
  );
};
