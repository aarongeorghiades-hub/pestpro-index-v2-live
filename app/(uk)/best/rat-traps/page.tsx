import type { Metadata } from "next";
import GuideLayout from "@/components/GuideLayout";
import ProductCard from "@/components/ProductCard";
import TopPicks, { ProsList } from "@/components/TopPicks";
import ShopCallout from "@/components/ShopCallout";
import FindProviderCTA from "@/components/FindProviderCTA";
import Callout from "@/components/Callout";
import DecisionBox from '@/components/DecisionBox';

// S67 R8 — ROLLOUT REBUILD. Title and H1 byte-unchanged. Award labels, rank numerals
// and card order UNCHANGED as ruled.
//
// S67 R10 — THE THREE "most effective" BAIT STRINGS ARE GONE, UNDER LAW 193.
// They were NEVER TOUCH by a CONTENT-ONLY entry: CLAUDE.md protected "most effective"
// x3 on this page, "which are about BAIT", and nothing anywhere in scripts/ depended on
// any of them — proved twice, at S67 R9 and again before this edit, at zero occurrences
// outside this file. Law 193 says such an entry records why a past sweep skipped the
// text, not that the text is true, so the three fell to the ordinary claim rules.
//
// A SOURCE WAS FOUND AND IT CONTRADICTED THE PAGE. Nebraska Extension G1737 lists
// peanut butter as ONE OF SIX attractive baits and ranks none of them. So the claim was
// not deletable-or-keepable — it was WRONG, and it is replaced by what the source
// actually says, quoted and attributed to the host actually read (S59-A).
//
// AND THE SOURCING TURNED UP A SECOND FAULT IN THE SAME STRING. "Comes with peanut
// butter bait" is false against the listing: the trap ships with an EMPTY bait pod and
// the listing's own words are "Simple to Bait with Peanut Butter". Two of the three
// strings asserted that bait was included. Neither now does.
//
// CLAUDE.md ALSO RECORDS a "four-categories sentence" on this route at line 164. It is
// NOT here — 0 occurrences, measured at S67 R1 and again at S67 R6. It lives on
// /best/cockroach-killers, and the correction of record is in CLAUDE.md's S67 R6 section.
//
// 2026-12-11: rank 1 ASIN B08V918HNB (Rat Reaper XXL) was currently unavailable on
// amazon.co.uk. Replaced with B0BWQ61ZL2, BATUUTAH XXL 2-pack, which was in stock
// that day. Award label and rank are unchanged. The bait-pod notes above describe
// the removed listing, not the current card.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Best Rat Traps UK 2026: Extra-Large Snap Traps",
    description:
      "Two extra-large snap traps for most homes, a covered trap where pets or children are about, and a four-pack for several runs. Direct Amazon UK links.",
    alternates: { canonical: "https://pestproindex.com/best/rat-traps" },
    openGraph: {
      title: "Best Rat Traps UK 2026: Extra-Large Snap Traps",
      description:
        "Two extra-large snap traps for most homes, a covered trap where pets or children are about, and a four-pack for several runs. Direct Amazon UK links.",
      url: "https://pestproindex.com/best/rat-traps",
      type: "article",
      siteName: "PestPro Index",
    },
  };
}

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Best Rat Traps UK 2026: Extra-Large Snap Traps",
  description:
    "Two extra-large snap traps for most homes, a covered trap where pets or children are about, and a four-pack for several runs. Direct Amazon UK links.",
  datePublished: "2026-03-30",
  dateModified: "2026-12-12",
  author: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  publisher: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  mainEntityOfPage: { "@type": "WebPage", "@id": "https://pestproindex.com/best/rat-traps" },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://pestproindex.com" },
    { "@type": "ListItem", position: 2, name: "Best", item: "https://pestproindex.com/best" },
    {
      "@type": "ListItem",
      position: 3,
      name: "Best Rat Traps UK 2026: Extra-Large Snap Traps",
      item: "https://pestproindex.com/best/rat-traps",
    },
  ],
};

// SOURCES. Quotations extracted by byte range and exact-matched before drafting
// (Law 164); each citation names the host actually read (S59-A). Both bodies were banked
// at S66 R8 and are kept under Law 175; neither was re-fetched.
const SRC = {
  // S67 R10 — added under Law 193. The three "most effective" bait claims were
  // NEVER TOUCH by a CONTENT-ONLY entry with no machinery behind it, so they were
  // subject to the claim rules like any other text: sourced, or deleted. A source was
  // found, and it does not say what the page said.
  unl: "https://extensionpubs.unl.edu/publication/g1737/2007/html/view",
  defra:
    "https://www.gov.uk/government/publications/code-of-practice-prevention-and-control-of-rodent-infestations-on-poultry-farms/code-of-practice-prevention-and-control-of-rodent-infestations-on-poultry-farms",
  hse: "https://www.hse.gov.uk/biocides/using/rodenticides.htm",
};

type ProductRecord = {
  anchorId: string;
  asin: string;
  rank: number;
  cardName: string;
  cardLabel: string;
  features: string[];
  tableCells: string[];
  h2Label: string;
  h2Name: string;
  tocLabel: string;
  tocName: string;
  // S70 R1 (Law 195) selling layer: top-picks reason, benefit-led blurb, pros.
  // Every fact in them is one the features above already carry from the listing.
  pick: string;
  blurb: string;
  pros: string[];
};

// Feature text and comparison cells rebuilt from the banked listings, fetched 2026-09-01,
// inside the S45-C window. "Trusted by pest controllers across the UK" is deleted — a G3
// hit, and no listing or source supports it.
const products: ProductRecord[] = [
  {
    anchorId: "best-overall",
    asin: "B0BWQ61ZL2",
    rank: 1,
    cardName: "BATUUTAH XXL Rat Traps, 2 Pack",
    cardLabel: "Best Overall",
    features: [
      "Fetched title: XXL Rat Traps 2 Pack, Extra Large Heavy Duty Snap Traps",
      "Number of pieces 2; target species listed as Mouse, Rat",
      "The maker describes each trap as 21 cm; the dimensions row reads 20 x 10 x 10 cm",
      "Item weight listed as 880 g; colour black",
      "The maker says no poisons and no glue boards, for homes, gardens, garages and warehouses",
    ],
    tableCells: ["BATUUTAH XXL, 2 pack", "Snap trap; 2 pieces; Mouse and Rat, as listed", "Best Overall"],
    h2Label: "Best Overall",
    h2Name: "BATUUTAH XXL Rat Traps",
    tocLabel: "Best Overall",
    tocName: "BATUUTAH XXL 2 Pack",
    pick: "For most homes, indoors or out: two extra-large snap traps, listed for mice and rats.",
    blurb: "A strong fit for most homes, indoors or out: the listing is a 2-pack of extra-large snap traps, with Mouse and Rat as the target species. The maker describes each trap as 21 cm; the dimensions row reads 20 by 10 by 10 cm, and the item weight is listed as 880 g. The maker says it uses no poisons and no glue boards.",
    pros: ["Two traps in the pack", "Target species listed as Mouse and Rat", "Extra-large snap trap, per the title", "No poisons and no glue boards, the maker says"],
  },
  {
    anchorId: "best-safety",
    asin: "B07W9FMLWF",
    rank: 2,
    cardName: "Mastertrap Rat Bait Station Box",
    cardLabel: "Best for Pet & Child Safety",
    features: [
      "A box with a snap trap inside, not a bait station for poison",
      "Listed as a single unit with a black lid",
      "Target species listed as Rat",
      "Puts the mechanism behind a lid rather than in the open",
    ],
    tableCells: ["Mastertrap Rat Bait Station Box", "Boxed snap trap, 1 unit", "Best for Pet & Child Safety"],
    h2Label: "Best for Pet & Child Safety",
    h2Name: "Mastertrap Rat Bait Station Box",
    tocLabel: "Best for Pet & Child Safety",
    tocName: "Mastertrap Rat Bait Station Box",
    pick: "For a house with a dog or small children: a snap trap behind a lid.",
    blurb: "Choose this one if you have a dog or small children in the house. It is a snap trap inside a box, sold as a single unit with a black lid, so the mechanism is not in the open where a dog or a child can reach it. Despite the name, it holds a trap and is not a station for poison.",
    pros: ["Snap mechanism sits behind a lid", "Single unit with a black lid", "Target species listed as Rat"],
  },
  {
    anchorId: "best-professional",
    asin: "B071DJVBT4",
    rank: 3,
    cardName: "ROSHIELD 4-Pack Rat Trap",
    cardLabel: "Best Professional-Grade",
    features: [
      "Four traps in the pack — the most placement points here",
      "Listed as metal and plastic, 150 grams",
      "Listed as reusable and easy to set",
      "Target species listed as Mouse, Rat",
    ],
    tableCells: ["ROSHIELD 4-Pack Rat Trap", "Snap trap, metal-plastic, 4 pack", "Best Professional-Grade"],
    h2Label: "Best Professional-Grade",
    h2Name: "ROSHIELD 4-Pack Rat Trap",
    tocLabel: "Best Professional-Grade",
    tocName: "ROSHIELD 4-Pack Rat Trap",
    pick: "For covering several runs at once: four reusable snap traps in one pack.",
    blurb: "If you need to cover several runs at once, this pack gives you four traps, more placement points than anything else here. They are metal and plastic, listed as reusable and easy to set, with Mouse and Rat as the stated target species.",
    pros: ["Four traps in the pack", "Listed as reusable and easy to set", "Metal and plastic build", "Target species listed as Mouse and Rat"],
  },
];

// S70 R1 (Law 195): the one-line safety/legal note carried inside the decision
// block (the top-picks box). It satisfies Law 180 on this route; the full legal
// and safety sections sit below the picks.
const SAFETY_NOTE = (
  <>
    In the open or on an outdoor run, a spring trap must be set in a
    tunnel.{" "}
    <a href="#legal" className="underline">
      The legal position
    </a>
    .
  </>
);

const tocItems = [
  { id: "compared", title: "The Three Traps Compared" },
  ...products.map((p) => ({ id: p.anchorId, title: `${p.tocLabel} — ${p.tocName}` })),
  { id: "situation", title: "Trap or Bait" },
  { id: "legal", title: "The Legal Position on Rat Traps" },
  { id: "limits", title: "Where a Trap Catches Nothing" },
  { id: "what-decides", title: "What Decides the Choice" },
  { id: "alternatives", title: "If Trapping Is Not the Answer" },
  { id: "using", title: "Setting and Placing Them" },
  { id: "faq", title: "Frequently Asked Questions" },
];


const NOT_IDEAL: Record<string, string> = {
  "B0BWQ61ZL2": "A dog or small children can reach an open snap. The Mastertrap box on this page puts the mechanism behind a lid.",
  "B07W9FMLWF": "You need several traps for several runs. The ROSHIELD pack on this page is four snap traps.",
  "B071DJVBT4": "The snap needs to sit behind a lid. That is the Mastertrap box on this page.",
};


const faqs = [
  { q: "What are the best rat traps for a UK home in 2026?", a: "On this page the BATUUTAH XXL Rat Traps, 2 Pack are the overall pick for most homes, indoors or out, and are listed for mice and rats. The Mastertrap Rat Bait Station Box is the pick where a dog or small children are about, because the snap sits behind a lid. The ROSHIELD 4-Pack Rat Trap is the pack for several runs." },
  { q: "Which rat trap is safer around pets and children?", a: "The Mastertrap Rat Bait Station Box. The page describes it as a snap trap behind a lid, for a house with a dog or small children." },
  { q: "How long should I leave a new rat trap before deciding it has failed?", a: "The page applies Defra’s guidance on bait boxes to any new object in a rat’s territory: allow two to three weeks before deciding the method is not working. A trap moved on day three was never given a chance." },
  { q: "Do I need more than one rat trap?", a: "The page says too few traps is the usual fault, and the ROSHIELD listing is a four-pack for covering several runs at once. The BATUUTAH listing is a 2-pack." },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function BestRatTrapsPage() {
  return (
    <GuideLayout
      title="Best Rat Traps UK 2026: Extra-Large Snap Traps"
      subtitle="Three rat traps for UK homes: a two-pack of extra-large snap traps, a lidded box trap for homes with pets, and a four-pack"
      lastUpdated="December 2026"
      readingTime="6 min"
      breadcrumbParent={{ label: "Best", href: "/best" }}
      tocItems={tocItems}
      relatedGuides={[
        { title: "How to Get Rid of Rats: Complete UK Guide", href: "/guides/how-to-get-rid-of-rats" },
        { title: "How to Get Rid of Mice: Complete UK Guide", href: "/guides/how-to-get-rid-of-mice" },
        { title: "Wasp Nest Removal: Complete UK Guide", href: "/guides/wasp-nest-removal" },
        { title: "How to Get Rid of Bed Bugs: Complete UK Guide", href: "/guides/how-to-get-rid-of-bed-bugs" },
        { title: "How to Get Rid of Cockroaches: Complete UK Guide", href: "/guides/how-to-get-rid-of-cockroaches" },
        { title: "How to Get Rid of Fleas: Complete UK Guide", href: "/guides/how-to-get-rid-of-fleas" },
        { title: "Pest Control Costs UK 2026", href: "/guides/pest-control-costs" },
        { title: "How to Get Rid of Ants: Complete UK Guide", href: "/guides/how-to-get-rid-of-ants" },
        { title: "How to Get Rid of Squirrels: Complete UK Guide", href: "/guides/how-to-get-rid-of-squirrels" },
        { title: "Pigeon Control: Complete UK Guide", href: "/guides/pigeon-control" },
        { title: "How to Get Rid of Moths", href: "/guides/how-to-get-rid-of-moths" },
        { title: "Restaurant Pest Control: UK Compliance Guide", href: "/guides/restaurant-pest-control" },
        { title: "Carpet Beetle Control: Complete UK Guide", href: "/guides/carpet-beetle-control" },
      ]}
      relatedProducts={[
        { title: "Best Mouse Traps UK 2026", href: "/best/mouse-traps" },
        { title: "Best Carpet Beetle Treatments UK 2026", href: "/best/carpet-beetle-treatments" },
        { title: "Best Wasp Killers UK 2026", href: "/best/wasp-killers" },
        { title: "Best Bed Bug Treatments UK 2026", href: "/best/bed-bug-treatments" },
        { title: "Best Flea Treatments UK 2026", href: "/best/flea-treatments" },
        { title: "Best Cockroach Killers UK 2026", href: "/best/cockroach-killers" },
        { title: "Best Ant Killers UK 2026", href: "/best/ant-killers" },
        { title: "Best Squirrel Deterrents UK 2026", href: "/best/squirrel-deterrents" },
        { title: "Best Bird Deterrents UK 2026", href: "/best/bird-deterrents" },
        { title: "Best Moth Killers UK", href: "/best/moth-killers" },
        { title: "Best Commercial Fly Killers UK 2026", href: "/best/commercial-fly-killers" },
      ]}
      articleSchema={articleSchema}
      breadcrumbSchema={breadcrumbSchema}
      topPicks={
        <TopPicks
          note={SAFETY_NOTE}
          picks={products.slice(0, 3).map((p) => ({
            label: p.cardLabel,
            name: p.cardName,
            reason: p.pick,
            bullets: p.pros.slice(0, 3),
            asin: p.asin,
            anchorId: p.anchorId,
          }))}
        />
      }
    >
      {/* Affiliate disclosure */}
      <div className="not-prose mb-8 rounded-xl border border-[var(--color-ochre-edge)] bg-[var(--color-ochre-wash)] p-4">
        <p className="text-sm text-[var(--color-ochre-deep)]">
          <strong>Affiliate disclosure:</strong> PestPro Index is
          reader-supported. When you buy through links on this page, we may earn
          a small commission at no extra cost to you. This helps us keep the
          site running and free for everyone. As an Amazon Associate, PestPro
          Index earns from qualifying purchases.
        </p>
      </div>

      <p className="not-prose mb-3 text-sm font-semibold text-[var(--color-ink-mute)]">Last checked: December 2026</p>
      <p>
        For UK homes in 2026, the best rat traps are the BATUUTAH XXL Rat Traps, 2 Pack for most homes indoors or out, and the Mastertrap Rat Bait Station Box where a dog or small children are about.
      </p>

<p>
        Three rat traps, compared on what each listing states, with the law on
        where you may set them. The BATUUTAH XXL gives you two extra-large
        snap traps, listed for mice and rats. If you have a dog or small children,
        the Mastertrap box keeps the snap mechanism behind a lid, and the Roshield
        four-pack gives you the most traps to place.
      </p>

      {/* [16] Comparison table */}
      <h2 id="compared">The Three Traps Compared</h2>
      <p>
        The product and listing columns are what the Amazon listing itself states. Where a
        listing does not state something, the cell says so rather than guessing.
        The BATUUTAH listing states a size; the other two do not state a trigger
        weight or a trap size. Best for is the job this page already gives that product. Not ideal if is a contrast already drawn on this page.
      </p>
      <div className="not-prose overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-[var(--color-paper-sunk)]">
              <th className="text-left p-2 border-b font-semibold">Product</th>
              <th className="text-left p-2 border-b font-semibold">
                Type, material and pack, as listed
              </th>
              <th className="text-left p-2 border-b font-semibold">Award</th>
              <th className="text-left p-2 border-b font-semibold">Best for</th>
              <th className="text-left p-2 border-b font-semibold">Not ideal if</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.asin} className="align-top">
                {p.tableCells.map((c, i) => (
                  <td key={i} className="p-2 border-b">
                    {c}
                  </td>
                ))}
                <td className="p-2 border-b">{p.pick}</td>
                <td className="p-2 border-b">{NOT_IDEAL[p.asin]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {products.map((p, i) => (
        <div key={p.asin}>
          <h2 id={p.anchorId}>
            {p.h2Label} &mdash; {p.h2Name}
          </h2>
          <div className="not-prose my-6">
            <ProductCard
              name={p.cardName}
              features={p.features}
              asin={p.asin}
              bestFor={p.cardLabel}
              rank={p.rank}
            />
          </div>
          <p>{p.blurb}</p>
          <ProsList pros={p.pros} />
        </div>
      ))}

      {/* DECISION BLOCK — situation first. The legal line and the catches-nothing line
          sit ABOVE the product lines. No Amazon link, no price, no image, no award. */}
      <DecisionBox>
          <li>
            <strong>You are choosing between trapping and poisoning.</strong>{" "}
            HSE asks you to weigh other methods before an anticoagulant (
            <a href={SRC.hse} rel="nofollow" className="underline">
              HSE
            </a>
            ) —{" "}
            <a href="#situation" className="underline">
              trap or bait
            </a>
            .
          </li>
          <li>
            <strong>You want to know what the law allows.</strong> Break-back
            traps sit in a specific place in the spring trap rules —{" "}
            <a href="#legal" className="underline">
              the legal position
            </a>
            .
          </li>
          <li>
            <strong>Your traps have been out a week with nothing.</strong> That
            is expected, and Defra says why —{" "}
            <a href="#limits" className="underline">
              where a trap catches nothing
            </a>
            .
          </li>
          <li>
            <strong>You have children or pets in the house.</strong> One of the
            three puts the mechanism inside a box —{" "}
            <a href="#best-safety" className="underline">
              the boxed trap
            </a>
            .
          </li>
        </DecisionBox>

      {/* [0] Situation */}
      <h2 id="situation">Trap or Bait</h2>
      <p>
        Bait is not the default. HSE&rsquo;s own advice before reaching for a
        rodenticide is that{" "}
        <em>
          &ldquo;it is important to remember to consider other available control
          methods, such as those listed above, before reaching for anticoagulant
          products.&rdquo;
        </em>{" "}
        (
        <a href={SRC.hse} rel="nofollow">
          HSE
        </a>
        ). Trapping is one of those methods.
      </p>
      <p>
        The trade-off is reach. A trap works where you can put it, on a run you
        can find. Where rats are nesting in a cavity or under a floor you cannot
        open, bait in a locked station reaches further — and that is our{" "}
        <a href="/best/rat-bait-stations">rat bait stations</a> page.
      </p>

      {/* [1] Legal */}
      <ShopCallout
        id="ready-tonight"
        heading="Ready to sort it tonight?"
        body="The lead pick is the one to order. The price is on Amazon."
        moreHref="#quick-verdict"
        moreLabel="Back to the quick verdict"
        picks={products.slice(0, 3).map((p) => ({
          label: p.cardLabel,
          name: p.cardName,
          asin: p.asin,
        }))}
      />

      <h2 id="legal">The Legal Position on Rat Traps</h2>
      <p>
        Spring traps generally need approval by order before they may be used.
        Break-back rat traps are the documented exception. Defra&rsquo;s code of
        practice for rodent control states that{" "}
        <em>
          &ldquo;Only spring traps approved under the Spring Traps Approval Order
          (or equivalent in Scotland , Wales and Northern Ireland ) may be used,
          although break back traps commonly used against rats and mice are
          exempt from the requirement to be approved.&rdquo;
        </em>{" "}
        (
        <a href={SRC.defra} rel="nofollow">
          Defra code of practice
        </a>
        ). All three traps on this page are break-back traps.
      </p>
      <p>
        Where they go is regulated even though the trap is not.{" "}
        <em>
          &ldquo;It is illegal to use any spring traps on outdoor runs or in the
          open unless they are set in natural or artificial tunnels.&rdquo;
        </em>{" "}
        A trap set openly in a garden is not merely a bad idea.
      </p>

      {/* [2] Where it does not help */}
      <h2 id="limits">Where a Trap Catches Nothing</h2>
      <p>
        <strong>Rats avoid new objects, and that takes weeks not days.</strong>{" "}
        Defra&rsquo;s guidance on bait boxes applies to any new object in a
        rat&rsquo;s territory: allow two to three weeks before deciding the
        method is not working. A trap moved on day three was never given a
        chance.
      </p>
      <p>
        <strong>Too few traps is the usual fault.</strong> Defra puts the scale
        of monitoring bluntly:{" "}
        <em>
          &ldquo;Absolute rodent counts depend on the number, type and location
          of traps and a minimum of 20 well-placed spring traps per house, baited
          with an attractive allergen-free bait, is recommended to monitor
          progress in mouse control.&rdquo;
        </em>{" "}
        That figure is for monitoring mice in a poultry house, not for a kitchen
        — but the direction of travel is the point: one trap is not a treatment.
      </p>
      <p>
        <strong>A trap does nothing about the way in.</strong> Every rat you
        catch is replaced until the gap is closed.
      </p>

      {/* [3] Criteria */}
      <h2 id="what-decides">What Decides the Choice</h2>
      <h3>1. How many traps you get</h3>
      <p>
        The packs here are two, one and four. Given that too few traps is the
        commonest reason trapping fails, that is the first column to read.
      </p>
      <h3>2. Open trap or boxed trap</h3>
      <p>
        Two are bare snap traps. One is a snap trap inside a lidded box, which is
        the option that matters in a house with a dog or small children.
      </p>
      <h3>3. What the listing says it is for</h3>
      <p>
        Two list Rat as the target species; the four-pack lists Mouse and Rat.
        Trap size and trigger weight are not stated on any of the three.
      </p>

      <div className="not-prose">
        <Callout type="tip">
          <p>
            Peanut butter is one of several baits an extension service names for
            rat traps &mdash; not a ranked best, and not the only one. Nebraska
            Extension&rsquo;s G1737 lists them:{" "}
            <em>
              &ldquo;Peanut butter, nutmeat, marshmallow, hot dog, bacon and
              pepperoni are attractive baits.&rdquo;
            </em>{" "}
            The same publication is specific about fixing whatever you use in
            place:{" "}
            <em>
              &ldquo;For baited traps, secure bait to the trigger with string or
              common glue.&rdquo;
            </em>{" "}
            (
            <a href={SRC.unl} rel="nofollow">
              University of Nebraska&ndash;Lincoln Extension, G1737 Controlling
              Rats
            </a>
            ). Cheese is not mentioned either way, so nothing is said here about
            it.
          </p>
        </Callout>
      </div>


      {/* [14] Alternatives */}
      <h2 id="alternatives">If Trapping Is Not the Answer</h2>
      <p>
        <strong>Proof the building.</strong> It is the only step that stops the
        next rat as well as this one.
      </p>
      <p>
        <strong>Bait in a locked station, where you cannot reach the runs.</strong>{" "}
        A cavity or a subfloor is where trapping runs out — see our{" "}
        <a href="/best/rat-bait-stations">rat bait stations</a> and{" "}
        <a href="/best/rat-poison">rat poison</a> pages.
      </p>
      <p>
        <strong>Call someone for anything sustained.</strong> Repeated catches
        over weeks means a population, not a visitor.
      </p>

      {/* [15] Using them */}
      <h2 id="using">Setting and Placing Them</h2>
      <ol>
        <li>
          <strong>Set them along walls, at right angles to the run.</strong> Rats
          travel edges and rarely cross open floor.
        </li>
        <li>
          <strong>Set them in a tunnel or box outdoors.</strong> That is the
          legal requirement quoted above, not a preference.
        </li>
        <li>
          <strong>Use more traps than feels necessary.</strong> Too few is the
          commonest reason a trapping programme fails.
        </li>
        <li>
          <strong>Leave them in place for two to three weeks.</strong> New-object
          avoidance is real and it is the reason week one is quiet.
        </li>
        <li>
          <strong>Check them daily.</strong> A set trap left unchecked is
          indefensible, and an unsprung trap tells you as much as a sprung one.
        </li>
      </ol>


      <h2 id="faq">Frequently Asked Questions</h2>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {faqs.map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}

      <FindProviderCTA
        heading="Still catching rats after a month?"
        subtext="Sustained catches mean a population and a way in, not a visitor. Compare pest control providers near you — no fees, no commissions."
      />
      <ShopCallout
        id="top-kit"
        heading="Top recommended kit"
        body="The lead pick is the one to order. The price is on Amazon."
        moreHref="#quick-verdict"
        moreLabel="Back to the quick verdict"
        picks={products.slice(0, 3).map((p) => ({
          label: p.cardLabel,
          name: p.cardName,
          asin: p.asin,
        }))}
      />
    </GuideLayout>
  );
}
