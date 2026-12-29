import { ImageResponse } from "next/og";
import { getContentBySlug } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Case study on sukaseven.com";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getContentBySlug(`work/${slug}`);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(145deg, #10192b 0%, #0a101d 100%)",
          color: "#f3f7ff",
        }}
      >
        <div style={{ fontSize: 34, color: "#93bcf7" }}>{study?.frontmatter.project ?? ""}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 80, lineHeight: 1.05, letterSpacing: -2 }}>{study?.frontmatter.title ?? ""}</div>
          <div style={{ fontSize: 34, lineHeight: 1.4, color: "#b4c5e0", marginTop: 28 }}>
            {study?.frontmatter.description ?? ""}
          </div>
        </div>
        <div style={{ fontSize: 28, color: "#95aacb" }}>sukaseven.com</div>
      </div>
    ),
    size,
  );
}
