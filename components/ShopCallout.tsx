import Link from "next/link";
import AmazonCta from "@/components/AmazonCta";

// A repeat of the buy decision part-way down a long guide, and again at the
// end, so a reader who is ready does not have to scroll back to the verdict.

export type ShopCalloutPick = {
  label: string;
  name: string;
  asin: string;
};

export default function ShopCallout({
  id,
  heading,
  body,
  picks,
  market = "uk",
  moreHref,
  moreLabel,
}: {
  id?: string;
  heading: string;
  body?: string;
  picks: ShopCalloutPick[];
  market?: "uk" | "us";
  moreHref?: string;
  moreLabel?: string;
}) {
  const [lead, ...rest] = picks;
  if (!lead) return null;

  return (
    <aside
      id={id}
      className="not-prose my-8 overflow-hidden rounded-xl border-2 border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
    >
      <div className="px-4 py-4 sm:px-5 sm:py-5">
        <p className="m-0 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-saffron)]">
          {heading === "Top recommended kit" ? "Before you go" : "Buy the kit"}
        </p>
        <p className="m-0 mt-1 text-xl font-bold leading-tight sm:text-2xl">{heading}</p>
        {body ? <p className="m-0 mt-2 max-w-[62ch] text-[15px] leading-snug text-white/85">{body}</p> : null}

        <div className="mt-4 rounded-lg bg-white px-4 py-4 text-[var(--color-ink)]">
          <p className="m-0 text-[11px] font-bold uppercase tracking-wide text-[var(--color-primary)]">
            {lead.label}
          </p>
          <p className="m-0 mt-1 text-lg font-bold leading-snug">{lead.name}</p>
          <div className="mt-3">
            <AmazonCta asin={lead.asin} market={market} size="lg">
              Check Price on Amazon →
            </AmazonCta>
          </div>
          {rest.length > 0 ? (
            <ul className="m-0 mt-4 list-none space-y-2 border-t border-[var(--color-rule)] p-0 pt-3">
              {rest.map((p) => (
                <li key={p.asin} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="m-0 text-sm leading-snug">
                    <span className="font-bold text-[var(--color-primary)]">{p.label}. </span>
                    {p.name}
                  </p>
                  <AmazonCta asin={p.asin} market={market}>
                    See It on Amazon →
                  </AmazonCta>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="m-0 mt-3 text-[11px] leading-snug text-[var(--color-ink-mute)]">
            As an Amazon Associate, PestPro Index earns from qualifying purchases.
          </p>
        </div>

        {moreHref && moreLabel ? (
          <p className="m-0 mt-3 text-sm">
            {moreHref.startsWith("#") ? (
              <a href={moreHref} className="font-semibold text-[var(--color-saffron)] hover:underline">
                {moreLabel}
              </a>
            ) : (
              <Link href={moreHref} className="font-semibold text-[var(--color-saffron)] hover:underline">
                {moreLabel}
              </Link>
            )}
          </p>
        ) : null}
      </div>
    </aside>
  );
}
