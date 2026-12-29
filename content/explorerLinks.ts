import type { Tab, FileNode, StatsData, RoadmapTask } from "@/types/portfolio";

export const tabs: Tab[] = [
  { label: "sukaseven", url: "/", isActive: true, isExternal: false },
  { label: "katanaid", url: "https://katanaid.com", isExternal: true },
  { label: "caphene", url: "https://caphene.space", isExternal: true },
  { label: "anyudock", url: "https://anyudock.cloud", isExternal: true },
  { label: "inyeon", url: "https://inyeon-upstream.vercel.app", isExternal: true },
  { label: "retsu", url: "https://github.com/suka712/retsu", isExternal: true },
  { label: "tldraw", url: "https://tldraw.sukaseven.com", isExternal: true },
];

export const fileTree: FileNode[] = [
  {
    name: "index",
    path: "index",
    type: "file",
    displayExtension: ".mdx",
  },
  {
    name: "projects",
    path: "projects",
    type: "folder",
    children: [
      {
        name: "KatanaID",
        path: "projects/KatanaID",
        caseStudy: "katanaid",
        type: "file",
        status: "live",
        displayExtension: ".go",
      },
      {
        name: "Caphene",
        path: "projects/Caphene",
        caseStudy: "caphene",
        type: "file",
        status: "live",
        displayExtension: ".space",
      },
      {
        name: "Retsu",
        path: "projects/Retsu",
        caseStudy: "retsu",
        type: "file",
        status: "live",
        displayExtension: ".go",
      },
      {
        name: "AnyuDock",
        path: "projects/AnyuDock",
        type: "file",
        status: "live",
        displayExtension: ".ts",
      },
      {
        name: "Inyeon",
        path: "projects/Inyeon",
        type: "file",
        status: "live",
        displayExtension: ".py",
      },
      {
        name: "Anvago",
        path: "projects/Anvago",
        type: "file",
        status: "archived",
        displayExtension: ".ts",
      },
    ],
  },
  {
    name: "tools",
    path: "tools",
    type: "folder",
    children: [
      {
        name: "hasaki-go",
        path: "tools/hasaki-go",
        type: "file",
        status: "live",
        displayExtension: ".go",
      },
      {
        name: "tuna",
        path: "tools/tuna",
        type: "file",
        status: "live",
        displayExtension: ".py",
      },
      {
        name: "tldraw",
        path: "tools/tldraw",
        type: "file",
        status: "live",
        displayExtension: ".ts",
      },
    ],
  },
  {
    name: "experience",
    path: "experience",
    type: "folder",
    children: [
      {
        name: "CCUResearch",
        path: "experience/CCUResearch",
        caseStudy: "wanderscript",
        type: "file",
        status: "live",
        displayExtension: ".py",
      },
      {
        name: "PQDInternship",
        path: "experience/PQDInternship",
        type: "file",
        status: "archived",
        displayExtension: ".md",
      },
    ],
  },
];

export const caseStudyFiles = fileTree.flatMap((n) => n.children ?? []).filter((n) => n.caseStudy);

export function getMockStats(): StatsData {
  const now = new Date();
  return {
    commitStreak: 14,
    lastPushedRepo: "katana-id",
    lastPushedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    recentCommits: [
      {
        repo: "katana-id",
        message: "fix: enforce token revocation across verifier replicas",
        timestamp: new Date(
          now.getTime() - 2 * 60 * 60 * 1000
        ).toISOString(),
        sha: "a1b2c3d",
      },
      {
        repo: "caphene",
        message: "feat: add LiveKit voice & video study rooms",
        timestamp: new Date(
          now.getTime() - 5 * 60 * 60 * 1000
        ).toISOString(),
        sha: "e4f5g6h",
      },
      {
        repo: "retsu",
        message: "perf: batch Raft log entries under concurrent enqueues",
        timestamp: new Date(
          now.getTime() - 8 * 60 * 60 * 1000
        ).toISOString(),
        sha: "i7j8k9l",
      },
      {
        repo: "anyudock-cloud",
        message: "feat: support public share tokens for S3 uploads",
        timestamp: new Date(
          now.getTime() - 24 * 60 * 60 * 1000
        ).toISOString(),
        sha: "m0n1o2p",
      },
    ],
    services: [
      { name: "katanaid.com", url: "https://katanaid.com", status: "up", latency: 42 },
      { name: "caphene.space", url: "https://caphene.space", status: "up", latency: 38 },
      { name: "anyudock.cloud", url: "https://anyudock.cloud", status: "up", latency: 55 },
      { name: "tldraw.sukaseven.com", url: "https://tldraw.sukaseven.com", status: "up", latency: 48 },
    ],
    openPRs: 3,
    openIssues: 7,
  };
}

export const roadmapTasks: RoadmapTask[] = [
  { project: "katana-id", task: "Multi-replica AWS deployment", status: "in-progress" },
  { project: "caphene", task: "LiveKit study calls", status: "done" },
  { project: "retsu", task: "Chaos soak testing over SSH", status: "done" },
  { project: "anyudock-cloud", task: "Public share links", status: "done" },
  { project: "inyeon-upstream", task: "Offline local LLM engine", status: "done" },
];
