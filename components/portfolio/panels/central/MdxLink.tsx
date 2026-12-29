import type { ComponentProps } from "react";
import Link from "next/link";

/** Links within the site open in the main panel instead of reloading the deck. */
export function MdxLink({ href = "", ...props }: ComponentProps<"a">) {
  return href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} {...props} />;
}
