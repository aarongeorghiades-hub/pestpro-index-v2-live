import AmazonCta from "@/components/AmazonCta";

// The above-the-fold decision block. The lead pick is the one a buyer should
// click; the rest sit in a compact strip so the page still shows the choice
// without pushing the button below the first screen.
//
// HARD LINES: no price, rating, review count or image prop exists, so the box
// cannot render one. Links are direct /dp/<ASIN> only. The disclosure line
// renders inside the box, beside the links.

export type TopPick = {
  label: string;
  name: string;
  reason: string;
  asin: string;
  // Optional. UsToolCard emits no anchor id, so a US pick names its product as
  // plain text rather than linking to an anchor that does not exist.
  anchorId?: string;
  // Up to three lines already carried on the product record. Shown on the lead
  // pick only, so the strip under it stays one row high.
  bullets?: string[];
};

export default function TopPicks({
  picks,
  note,
  market = "uk",
}: {
  picks: TopPick[];
  market?: "uk" | "us";
  note?: React.ReactNode;
}) {
  const [lead, ...rest] = picks;
  if (!lead) return null;

  return (
    <div
      id="quick-verdict"
      className="not-prose mt-5 overflow-hidden rounded-xl border-2 border-[var(--color-primary)] bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[0_16px_40px_-20px_rgba(14,59,46,0.55)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 bg-[var(--color-primary)] px-4 py-3 text-white sm:px-5">
        <div>
          <p className="m-0 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-saffron)]">
            Quick verdict
          </p>
          <p className="m-0 text-lg font-bold leading-tight sm:text-xl">Start with this</p>
        </div>
        <p className="m-0 max-w-[28ch] text-[12px] leading-snug text-white/80">
          Direct Amazon {market === "us" ? "US" : "UK"} link. The price is on Amazon.
        </p>
      </div>

      {note ? (
        <p className="m-0 border-b border-[var(--color-primary-soft)] bg-[var(--color-primary-wash)] px-4 py-2 text-[12px] leading-snug text-[var(--color-ink-soft)] sm:px-5">
          <span aria-hidden="true">&#9888;&#xFE0E; </span>
          {note}
        </p>
      ) : null}

      <div className="bg-[var(--color-saffron-wash)] px-4 py-4 sm:px-5">
        <p className="m-0 inline-block rounded-full bg-[var(--color-saffron)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--color-primary)]">
          {lead.label}
        </p>
        {lead.anchorId ? (
          <a
            href={`#${lead.anchorId}`}
            className="mt-2 block text-xl font-bold leading-snug text-[var(--color-ink)] hover:underline"
          >
            {lead.name}
          </a>
        ) : (
          <p className="m-0 mt-2 text-xl font-bold leading-snug text-[var(--color-ink)]">{lead.name}</p>
        )}
        <p className="m-0 mt-1 text-[15px] leading-snug text-[var(--color-ink-soft)]">{lead.reason}</p>
        {lead.bullets && lead.bullets.length > 0 ? (
          <ul className="m-0 mt-3 list-none space-y-1.5 p-0">
            {lead.bullets.slice(0, 3).map((bullet) => (
              <li key={bullet} className="flex gap-2 text-[14px] leading-snug text-[var(--color-ink)]">
                <span aria-hidden="true" className="mt-0.5 font-bold text-[var(--color-primary)]">
                  ✓
                </span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-4">
          <AmazonCta asin={lead.asin} market={market} size="lg">
            Check Price on Amazon →
          </AmazonCta>
        </div>
      </div>

      {rest.length > 0 ? (
        <div className="border-t border-[var(--color-rule)]">
          <p className="m-0 px-4 pt-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-ink-mute)] sm:px-5">
            Other strong options
          </p>
          <ul className="m-0 list-none p-0">
            {rest.map((p) => (
              <li
                key={p.asin}
                className="flex flex-col gap-3 border-t border-[var(--color-rule)] px-4 py-3 first:border-t-0 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[11px] font-bold uppercase tracking-wide text-[var(--color-primary)]">
                    {p.label}
                  </p>
                  {p.anchorId ? (
                    <a
                      href={`#${p.anchorId}`}
                      className="block text-[15px] font-bold leading-snug text-[var(--color-ink)] hover:underline"
                    >
                      {p.name}
                    </a>
                  ) : (
                    <p className="m-0 text-[15px] font-bold leading-snug text-[var(--color-ink)]">{p.name}</p>
                  )}
                  <p className="m-0 text-[13px] leading-snug text-[var(--color-ink-soft)]">{p.reason}</p>
                </div>
                <AmazonCta asin={p.asin} market={market} className="w-full sm:w-auto">
                  Check Price on Amazon →
                </AmazonCta>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="m-0 border-t border-[var(--color-rule)] px-4 py-2.5 text-[11px] leading-snug text-[var(--color-ink-mute)] sm:px-5">
        As an Amazon Associate, PestPro Index earns from qualifying purchases.
      </p>
    </div>
  );
}

// Pros under each product spread. Plain list, rendered from the page's own data.
export function ProsList({ pros }: { pros: string[] }) {
  if (!pros.length) return null;
  return (
    <>
      <p>
        <strong>Pros:</strong>
      </p>
      <ul>
        {pros.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </>
  );
}
