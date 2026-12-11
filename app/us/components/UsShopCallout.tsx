import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import ShopCallout from '@/components/ShopCallout';
import { extractRoute } from '@/app/us/lib/cardIndex';
import { US_TOP_PICKS } from '@/app/us/lib/topPicksData';

// Mid-page and end-of-page reminder. Names and ASINs come from the route's own
// cards, in the same order UsTopPicks uses, so the callout cannot name a
// product the page does not card.
export default function UsShopCallout({
  slug,
  id,
  heading,
}: {
  slug: string;
  id?: string;
  heading: string;
}) {
  const src = readFileSync(join(process.cwd(), 'app/us', slug, 'page.tsx'), 'utf8');
  const cards = extractRoute(slug, src);
  const data = US_TOP_PICKS[slug];
  if (!data) throw new Error(`UsShopCallout: no box data for /us/${slug}`);
  const picked = new Map(data.picks.map((p) => [p.asin, p]));
  const picks = cards
    .filter((c) => picked.has(c.asin))
    .slice(0, 3)
    .map((c) => ({
      label: picked.get(c.asin)!.label,
      name: c.name,
      asin: c.asin,
    }));
  if (!picks.length) return null;
  return (
    <ShopCallout
      id={id}
      heading={heading}
      market="us"
      picks={picks}
      body="The pick below is already on this page. Open it on Amazon if you are ready to buy."
    />
  );
}
