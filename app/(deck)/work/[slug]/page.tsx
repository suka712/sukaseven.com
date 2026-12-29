import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { ArrowUpRight, Github, X } from "lucide-react";
import { MdxLink } from "@/components/portfolio/panels/central/MdxLink";
import { getAllContentInCategory, getContentBySlug } from "@/lib/content";
import { Measured } from "@/components/work/figures";
import { AgentSequence, AuditChart, DecodedToken } from "@/components/work/katanaid";
import { CommitSequence, FailoverChart } from "@/components/work/retsu";
import { BatchFigure } from "@/components/work/caphene";

const components = {
  a: MdxLink,
  Measured,
  AgentSequence,
  AuditChart,
  DecodedToken,
  CommitSequence,
  FailoverChart,
  BatchFigure,
};

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllContentInCategory("work").map((c) => ({ slug: c.slug.replace("work/", "") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = getContentBySlug(`work/${slug}`);
  if (!study) return {};
  const { title, description, project } = study.frontmatter;
  const fullTitle = `${project}: ${title}`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title: fullTitle, description, type: "article", url: `/work/${slug}` },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const study = getContentBySlug(`work/${slug}`);
  if (!study) notFound();
  const { title, description, project, facts, tech, url, github } = study.frontmatter;

  return (
    <article className="@container/study h-full overflow-y-auto scrollbar-panel">
      <div className="deck-enter mx-auto max-w-[53rem] px-5 @min-[660px]/study:px-12 py-7 @min-[660px]/study:py-9">
        <header className="pb-7 mb-8 border-b border-[#3a5c91]/35">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="size-[5px] rounded-full bg-[#82b0f2] shrink-0" />
              <span className="w-3 h-px bg-[#3b5e94] shrink-0" />
              <span className="text-xs font-mono text-[#96b1d9] tracking-tight truncate">~/work/{slug}</span>
            </div>
            <Link href="/" className="keycap inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium shrink-0">
              <X className="size-3.5" />
              Close
            </Link>
          </div>

          <p className="text-sm font-semibold text-[#93bcf7]">{project}</p>
          <h1 className="mt-2 text-[1.85rem] @min-[660px]/study:text-[2.5rem] font-semibold text-[#f3f7ff] tracking-[-0.03em] leading-[1.1] text-balance">
            {title}
          </h1>
          <p className="mt-4 text-lg text-[#b4c5e0] leading-relaxed max-w-[52ch]">{description}</p>

          {facts && (
            <dl className="mt-7 grid gap-x-8 gap-y-4 @min-[660px]/study:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-[13px] text-[#8299c0]">{f.label}</dt>
                  <dd className="mt-0.5 text-[15px] text-[#e6ecf7] leading-snug">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {tech && <p className="mt-5 text-[13px] text-[#95aacb] leading-relaxed">{tech.join(", ")}</p>}

          <div className="mt-6 flex flex-wrap gap-3">
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="keycap-ice inline-flex items-center gap-1 px-3.5 py-2 text-[13px] font-semibold">
                Live site
                <ArrowUpRight className="size-3.5" />
              </a>
            )}
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" className="keycap inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium">
                <Github className="size-3.5" />
                Source
              </a>
            )}
          </div>
        </header>

        <div className="prose-custom prose-work">
          <MDXRemote
            source={study.content}
            components={components}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />
        </div>
      </div>
    </article>
  );
}
