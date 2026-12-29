"use client";

import { startTransition, useState, useCallback, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { GridLayout } from "./GridLayout";
import { TopTabs } from "../panels/top/TopTabs";
import { PersonalStats } from "../panels/top/PersonalStats";
import { LastActive } from "../panels/top/LastActive";
import { Explorer } from "../panels/left/Explorer";
import { Links } from "../panels/left/Links";
import { CentralPanel } from "../panels/central/CentralPanel";
import { ListeningTo } from "../panels/right/ListeningTo";
import { PingPhone } from "../panels/right/PingPhone";
import { ActivityFeed } from "../panels/right/ActivityFeed";
import { LeftHealthPanel } from "../panels/bottom/HealthPanel";
import { NavigationTerminal } from "../panels/bottom/NavigationTerminal";
import { StatsTerminal } from "../panels/bottom/StatsTerminal";
import { NavigationGuide } from "../panels/bottom/NavigationGuide";
import { Login } from "../panels/right/Login";
import { WeatherPanel } from "../panels/right/WeatherPanel";
import { OsStats } from "../panels/top/OsStats";
import { LastDiff } from "../panels/left/LastDiff";
import { caseStudyFiles } from "@/content/explorerLinks";
import type { MobileTab } from "./MobileLayout";

type CollapsibleSection = "left" | "right";

/** `children` is the open case study, or nothing on the home page. */
export const PortfolioLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const caseStudy = pathname.startsWith("/work/") ? pathname.replace("/work/", "") : null;
  const [startedOnCaseStudy] = useState(caseStudy !== null);
  const [activePath, setActivePath] = useState<string | null>("index");
  const shownPath = caseStudy
    ? (caseStudyFiles.find((f) => f.caseStudy === caseStudy)?.path ?? null)
    : activePath;
  const [collapsedSections, setCollapsedSections] = useState<Set<CollapsibleSection>>(new Set());
  const [mobileTab, setMobileTab] = useState<MobileTab>("home");

  useEffect(() => {
    caseStudyFiles.forEach((f) => router.prefetch(`/work/${f.caseStudy}`));
  }, [router]);

  const handleFileSelect = useCallback((path: string) => {
    const file = caseStudyFiles.find((f) => f.path === path);
    if (file) {
      // Together, so a phone doesn't show the previous file while the study loads
      startTransition(() => {
        setMobileTab("home");
        router.push(`/work/${file.caseStudy}`);
      });
      return;
    }
    // Auto-switch to home tab on mobile so the user sees the content
    setMobileTab("home");
    setActivePath(path);
    if (caseStudy) router.push("/");
  }, [caseStudy, router]);

  const handlePing = () => {
    // Mock ping - would POST to backend in production
  };

  const toggleSection = useCallback((section: CollapsibleSection) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  }, []);

  const handleMobileTabChange = useCallback((tab: MobileTab) => {
    setMobileTab(tab);
  }, []);

  return (
    <GridLayout
      osStats={<OsStats />}
      tabs={<TopTabs />}
      personalStats={<PersonalStats />}
      lastActive={<LastActive />}
      leftFileTree={<Explorer onFileSelect={handleFileSelect} activePath={shownPath} />}
      leftDiff={<LastDiff />}
      leftListening={<ListeningTo />}
      leftLinks={<Links />}
      central={
        <>
          {/* Hidden, not removed, so going back finds the file where it was left. */}
          <div className="h-full" hidden={caseStudy !== null}>
            <CentralPanel contentPath={activePath} />
          </div>
          {caseStudy && children}
        </>
      }
      showCentralFirst={startedOnCaseStudy}
      rightLogin={<Login />}
      rightTaskBoard={<ActivityFeed />}
      rightWeather={<WeatherPanel />}
      rightPing={<PingPhone />}
      navTerminal={<NavigationTerminal onFileSelect={handleFileSelect} onPing={handlePing} />}
      healthPanel={<LeftHealthPanel />}
      statsTerminal={<StatsTerminal />}
      bottomGuide={<NavigationGuide />}
      collapsedSections={collapsedSections}
      onToggleSection={toggleSection}
      mobileTab={mobileTab}
      onMobileTabChange={handleMobileTabChange}
    />
  );
};
