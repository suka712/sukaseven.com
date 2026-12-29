import { PortfolioLayout } from "@/components/portfolio/layout/PortfolioLayout";

/** Stays mounted while pages change, so opening a case study only swaps the main panel. */
export default function DeckLayout({ children }: { children: React.ReactNode }) {
  return <PortfolioLayout>{children}</PortfolioLayout>;
}
