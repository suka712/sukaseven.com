export interface ContentFrontmatter {
  title: string;
  description: string;
  status: "live" | "wip" | "archived";
  displayExtension?: string;
  url?: string;
  github?: string;
  tech?: string[];
  /** Case studies only: the project the study is about, and its facts strip. */
  project?: string;
  facts?: { label: string; value: string }[];
}

export interface ContentData {
  frontmatter: ContentFrontmatter;
  content: string;
  slug: string;
}
