import { UK_AMAZON_TAG, US_AMAZON_TAG, SPONSORED_LINK_REL } from "@/lib/externalUrl";

// One button for every Amazon link on the estate. Saffron fill, bottle-green
// label, and a hover that swaps those two colours so the control stays
// obvious on a long page. Direct /dp/<ASIN> only — no search URL exists here.

export function amazonProductUrl(asin: string, market: "uk" | "us"): string | null {
  if (!asin || !asin.startsWith("B0")) return null;
  const tag = market === "us" ? US_AMAZON_TAG : UK_AMAZON_TAG;
  const host = market === "us" ? "https://www.amazon.com" : "https://www.amazon.co.uk";
  return `${host}/dp/${asin}?tag=${tag}`;
}

export function amazonButtonClass(size: "md" | "lg" = "md"): string {
  return [
    "inline-flex items-center justify-center rounded-lg bg-[var(--color-saffron)] font-bold text-[var(--color-primary)] shadow-[0_1px_0_rgba(14,59,46,0.18)] transition-colors",
    "hover:bg-[var(--color-primary)] hover:text-[var(--color-saffron)]",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
    size === "lg" ? "min-h-12 px-5 py-3 text-base" : "min-h-11 px-4 py-2.5 text-sm",
  ].join(" ");
}

export default function AmazonCta({
  asin,
  market = "uk",
  children = "Check Price on Amazon →",
  size = "md",
  className = "",
}: {
  asin: string;
  market?: "uk" | "us";
  children?: React.ReactNode;
  size?: "md" | "lg";
  className?: string;
}) {
  const href = amazonProductUrl(asin, market);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel={SPONSORED_LINK_REL}
      className={`${amazonButtonClass(size)} ${className}`.trim()}
    >
      {children}
    </a>
  );
}
