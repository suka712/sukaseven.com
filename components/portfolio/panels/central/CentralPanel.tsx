"use client";

import { useEffect, useState } from "react";
import { MDXRemote, type MDXRemoteSerializeResult } from "next-mdx-remote";
import { serialize } from "next-mdx-remote/serialize";
import { ArrowUpRight, Github } from "lucide-react";
import { FileBar } from "./FileBar";
import { MdxLink } from "./MdxLink";
import type { ContentData } from "@/types/content";

interface CentralPanelProps {
  contentPath: string | null;
}

export function CentralPanel({ contentPath }: CentralPanelProps) {
  const [content, setContent] = useState<ContentData | null>(null);
  const [mdxSource, setMdxSource] = useState<MDXRemoteSerializeResult | null>(null);
  const [renderedPath, setRenderedPath] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadContent() {
      setLoading(true);
      try {
        const slug = contentPath || "";
        const url = slug
          ? `/api/content?slug=${encodeURIComponent(slug)}`
          : "/api/content";
        const res = await fetch(url);
        if (!res.ok) throw new Error("Not found");
        const data: ContentData = await res.json();
        const serialized = await serialize(data.content);
        if (!cancelled) {
          setContent(data);
          setMdxSource(serialized);
          setRenderedPath(contentPath);
        }
      } catch {
        if (!cancelled) {
          setContent(null);
          setMdxSource(null);
          setRenderedPath(contentPath);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadContent();

    return () => {
      cancelled = true;
    };
  }, [contentPath]);

  if (loading && !content) {
    return (
      <div className="flex h-full items-center justify-center text-[#94add6] font-mono text-xs tracking-wider">
        <span className="animate-pulse-quick">LOADING MODULE…</span>
      </div>
    );
  }

  if (!content || !mdxSource) {
    return (
      <div className="flex h-full items-center justify-center text-[#94add6] font-mono text-xs">
        document not found
      </div>
    );
  }

  return (
    <article className="h-full overflow-y-auto scrollbar-panel px-6 sm:px-10 lg:px-12 py-7 sm:py-9">
      <div
        key={renderedPath ?? "index"}
        className={`max-w-[66ch] mx-auto deck-enter transition-opacity duration-200 ${
          loading ? "opacity-55" : "opacity-100"
        }`}
      >
        {content.frontmatter.title && (
          <header className="pb-6 mb-6 border-b border-[#3a5c91]/35">
            <FileBar path={renderedPath || "index"} status={content.frontmatter.status} />

            {/* Editorial display heading */}
            <h1 className="text-2xl sm:text-[2rem] font-semibold text-[#f3f7ff] tracking-[-0.025em] leading-[1.15]">
              {content.frontmatter.title}
            </h1>
            {content.frontmatter.description && (
              <p className="mt-2 text-[15px] text-[#95aacb] leading-relaxed">
                {content.frontmatter.description}
              </p>
            )}

            {/* Tech badges + mechanical keycap action buttons */}
            {((content.frontmatter.tech && content.frontmatter.tech.length > 0) ||
              content.frontmatter.url ||
              content.frontmatter.github) && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                {content.frontmatter.tech && content.frontmatter.tech.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {content.frontmatter.tech.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-[#122038] border border-[#2a436e] px-2 py-0.5 text-[11px] font-mono text-[#bed6fa] shadow-[2px_2px_0_0_#0c1526]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div />
                )}

                {(content.frontmatter.url || content.frontmatter.github) && (
                  <div className="flex items-center gap-2.5 pb-1 pr-1">
                    {content.frontmatter.url && (
                      <a
                        href={content.frontmatter.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="keycap-ice inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
                      >
                        Live site
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    )}
                    {content.frontmatter.github && (
                      <a
                        href={content.frontmatter.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="keycap inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                      >
                        <Github className="size-3.5" />
                        Source
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </header>
        )}

        <div className="prose-custom pb-6">
          <MDXRemote {...mdxSource} components={{ a: MdxLink }} />
        </div>
      </div>
    </article>
  );
}
