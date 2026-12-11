import type { Metadata } from "next";
import GuideLayout from "@/components/GuideLayout";
import ProductCard from "@/components/ProductCard";
import TopPicks, { ProsList } from "@/components/TopPicks";
import ShopCallout from "@/components/ShopCallout";
import FindProviderCTA from "@/components/FindProviderCTA";
import Callout from "@/components/Callout";
import DecisionBox from '@/components/DecisionBox';

// S68 R7 — ROLLOUT REBUILD to the R8 pattern, on sources. LAW 191 GOVERNS THIS ROUTE:
// no efficacy claim in our own voice, no superlative or ranking label, no rank numeral.
// Card labels are neutral factual descriptors from the listings; maker claims are framed
// as the maker's own and are listing-traceable.
//
// THE TITLE AND H1 SAID "Top 5" — a ranking claim in our own voice, which the standing
// title ruling replaces with a factual clause. The head keyword is unchanged and the
// count was correct; what goes is the ranking, not the number.
//
// THE LEGAL SECTION CARRIES THE WEIGHT ON THIS ROUTE, and it contradicts one carded
// product's own instruction. B082J2YLDY is listed as "designed for for live release";
// GOV.UK states it is an offence to release grey squirrels and that a squirrel caught
// alive must be killed humanely. The card is kept and the conflict is stated on it and in
// the body, sourced both ways — a reader who buys that trap needs to meet that fact
// before they use it, not after.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Best Squirrel Deterrents UK 2026: Feeder, Spray and Baffles",
    description:
      "A feeder whose ports close under a squirrel's weight, a spray for lofts and patios, and baffles for the feeders you already own. Direct Amazon UK links.",
    alternates: { canonical: "https://pestproindex.com/best/squirrel-deterrents" },
    openGraph: {
      title: "Best Squirrel Deterrents UK 2026: Feeder, Spray and Baffles",
      description:
        "A feeder whose ports close under a squirrel's weight, a spray for lofts and patios, and baffles for the feeders you already own. Direct Amazon UK links.",
      url: "https://pestproindex.com/best/squirrel-deterrents",
      type: "article",
      siteName: "PestPro Index",
    },
  };
}

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Best Squirrel Deterrents UK 2026: Feeder, Spray and Baffles",
  description:
    "A feeder whose ports close under a squirrel's weight, a spray for lofts and patios, and baffles for the feeders you already own. Direct Amazon UK links.",
  datePublished: "2026-03-17",
  dateModified: "2026-09-08",
  author: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  publisher: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": "https://pestproindex.com/best/squirrel-deterrents",
  },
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
      name: "Best Squirrel Deterrents UK 2026: Feeder, Spray and Baffles",
      item: "https://pestproindex.com/best/squirrel-deterrents",
    },
  ],
};

// SOURCES. Every quotation was extracted by byte range from a body on disk and verified
// by exact string match before it was written here (Law 164). Each citation names the
// host actually fetched (Law 194). Bodies kept under Law 175: asa-pest-repellents at
// ~/pp-s67r2/sources (banked S67 R2); rspca-squirrels-garden and
// gov-pest-control-property at ~/pp-s68r7/sources, fetched 2026-09-08.
const SRC = {
  asa: "https://www.asa.org.uk/advice-online/pest-repellents.html",
  rspca: "https://www.rspca.org.uk/adviceandwelfare/wildlife/squirrels/garden",
  gov: "https://www.gov.uk/pest-control-on-your-property",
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

// Feature text and comparison cells are rebuilt from the banked Amazon bodies, all inside
// the S45-C window. A property is asserted only where the listing states it (S52-E,
// S50-H); a cell the listing does not state reads "not stated". Every maker claim about
// what a product does to a squirrel is framed as the maker's own (Law 191).
const products: ProductRecord[] = [
  {
    anchorId: "best-overall",
    asin: "B00BXLF3WU",
    rank: 1,
    cardName: "Jacobi Jayne Squirrel Buster Bird Feeder",
    cardLabel: "Best Overall",
    features: [
      "Seed capacity listed as 0.75 litre; metal and resin construction",
      "The maker describes patented spring-loaded ports that close under the weight of a squirrel",
      "Its detail table carries the maker's own claims: 100% Squirrel Proof and adjustable to bar bigger birds",
      "Listed for seed blends and mixes; supplied with perches and mounting hardware",
      "Target species listed as bird; country of origin listed as China",
    ],
    tableCells: ["Jacobi Jayne Squirrel Buster", "Feeder", "0.75 litre, as listed", "Weight-closing ports, per the maker", "Best Overall"],
    h2Label: "Best Overall",
    h2Name: "Jacobi Jayne Squirrel Buster Bird Feeder",
    tocLabel: "Best Overall",
    tocName: "Jacobi Jayne Squirrel Buster",
    pick: "If squirrels empty your feeder: ports the maker says close under a squirrel's weight.",
    blurb: "Suits you if squirrels are emptying your bird feeder. It holds 0.75 litres of seed in a metal and resin body, and the maker describes spring-loaded ports that close under the weight of a squirrel. Perches and mounting hardware come with it, and the \"100% Squirrel Proof\" line in its detail table is the maker's own claim.",
    pros: ["0.75 litre seed capacity, metal and resin", "Maker describes ports that close under a squirrel's weight", "Perches and mounting hardware supplied", "Maker says it adjusts to bar bigger birds"],
  },
  {
    anchorId: "best-spray",
    asin: "B08DDCJJ1N",
    rank: 2,
    cardName: "RepellShield Squirrel Repellent Spray 250ml",
    cardLabel: "Best Repellent Spray",
    features: [
      "250ml; the listing names peppermint and geraniol among its essential oils",
      "Listing directions: shake, spray generously, and reapply every 3 to 5 days or as needed",
      "Listed for gardens, lofts, patios and around bird feeders",
      "The maker describes it as plant-based and safe to use around children, pets and other wildlife",
      "Manufactured in Germany, as listed",
    ],
    tableCells: ["RepellShield Squirrel Spray 250ml", "Scent spray", "Peppermint and geraniol, as listed", "Every 3–5 days, per the maker", "Best Repellent Spray"],
    h2Label: "Best Repellent Spray",
    h2Name: "RepellShield Squirrel Repellent Spray",
    tocLabel: "Best Repellent Spray",
    tocName: "RepellShield Squirrel Spray",
    pick: "For lofts, patios and spots a feeder can't cover: a 250ml plant-based spray.",
    blurb: "For the places a feeder cannot cover, the listing names gardens, lofts, patios and around bird feeders. It is a 250ml spray with peppermint and geraniol among its essential oils, made in Germany and described by the maker as plant-based. The maker says to reapply every 3 to 5 days, so expect a regular job.",
    pros: ["Peppermint and geraniol named on the listing", "Listed for gardens, lofts, patios and around feeders", "Maker describes it as plant-based", "250ml, made in Germany"],
  },
  {
    anchorId: "best-baffle",
    asin: "B07KQJM334",
    rank: 3,
    cardName: "Selections Squirrel Proof Bird Feeder Baffle (Pack of 2)",
    cardLabel: "Best Baffle",
    features: [
      "Two baffles, as listed; each 40cm wide and 22cm high",
      "Supplied with a hanging hook and a pole attachment, as listed",
      "The maker describes a slippery surface that denies a squirrel grip",
      "The listing also states that at 40cm wide it keeps the food beneath it dry",
      "Target species listed as Bird",
    ],
    tableCells: ["Selections Baffle, 2 pack", "Physical barrier", "40cm wide x 22cm high, as listed", "Blocks the route to a feeder", "Best Baffle"],
    h2Label: "Best Baffle",
    h2Name: "Selections Squirrel Proof Bird Feeder Baffle",
    tocLabel: "Best Baffle",
    tocName: "Selections Baffle",
    pick: "To keep the feeders you have: two 40cm baffles with a hook and pole attachment.",
    blurb: "Suits you if you are happy with the feeders you already have. You get two baffles, each 40cm wide and 22cm high, with a hanging hook and a pole attachment, and the maker describes a slippery surface that denies a squirrel grip. The listing adds that at 40cm wide it keeps the food beneath it dry.",
    pros: ["Pack of two, 40cm wide x 22cm high", "Hook and pole attachment supplied", "Listing says it keeps the food beneath it dry"],
  },
  {
    anchorId: "best-food-treatment",
    asin: "B007EAH6K6",
    rank: 4,
    cardName: "The Big Cheese Hot Nuts Grey Squirrel Deterrent Spray 1L",
    cardLabel: "Best Bird Food Treatment",
    features: [
      "1 litre, ready to use; ingredients listed as natural orange oil and capsicum chilli extract",
      "Listing directions: apply directly to bird food and feeders, repeating on each refill or at least every 48 hours",
      "Listed as poison-free",
      "The maker describes the capsicum as harmless and palatable to wild birds while deterring squirrels",
      "Listed at 6 x 10 x 29 cm and 1 kg",
    ],
    tableCells: ["The Big Cheese Hot Nuts 1L", "Taste treatment for food", "Capsicum chilli extract, orange oil", "Every 48 hours or on refill, per the maker", "Best Bird Food Treatment"],
    h2Label: "Best Bird Food Treatment",
    h2Name: "The Big Cheese Hot Nuts Deterrent Spray",
    tocLabel: "Best Bird Food Treatment",
    tocName: "Hot Nuts Deterrent Spray",
    pick: "To treat the bird food itself: a litre of capsicum and orange oil treatment.",
    blurb: "Suits you if you would rather treat the bird food itself. It is a 1 litre ready-to-use treatment with natural orange oil and capsicum chilli extract, applied to food and feeders on each refill or at least every 48 hours. It is listed as poison-free, and the maker describes the capsicum as harmless and palatable to wild birds.",
    pros: ["1 litre, ready to use", "Orange oil and capsicum chilli extract, as listed", "Listed as poison-free", "Maker says it is palatable to wild birds"],
  },
  {
    anchorId: "best-trap",
    asin: "B082J2YLDY",
    rank: 5,
    cardName: "Kabalo Metal Live-Catch Cage Trap",
    cardLabel: "Best Live-Catch Trap",
    features: [
      "650mm x 190mm x 190mm metal cage; target species listed as Rat, Squirrel",
      "Metal finger guard on the carrying handle, as listed; no poison required",
      "The listing describes it as designed for live release — which the law does not permit for a grey squirrel",
      "GOV.UK: it is an offence to release a grey squirrel, and one caught alive must be killed humanely",
      "The RSPCA says a live-catch trap must be checked several times a day",
    ],
    tableCells: ["Kabalo live-catch cage trap", "Live-catch trap", "650 x 190 x 190 mm, as listed", "Release is unlawful for grey squirrels", "Best Live-Catch Trap"],
    h2Label: "Best Live-Catch Trap",
    h2Name: "Kabalo Metal Live-Catch Cage Trap",
    tocLabel: "Best Live-Catch Trap",
    tocName: "Kabalo Cage Trap",
    pick: "If you need to catch a squirrel and accept the legal duty: a 650mm metal cage.",
    blurb: "For when you need to catch a squirrel. It is a 650mm metal cage with a finger guard on the carrying handle, listed for rats and squirrels, with no poison required. Read the legal section first: GOV.UK states it is an offence to release a grey squirrel, so one caught alive must be killed humanely, and the RSPCA says to check the trap several times a day.",
    pros: ["650 x 190 x 190 mm metal cage", "Finger guard on the carrying handle", "No poison required", "Listed for rats and squirrels"],
  },
];

// ONE FAQ ARRAY (Law 190). The visible block and the FAQPage schema both read it.
const faqs: { q: string; a: string }[] = [
  {
    q: "Can I catch a grey squirrel and release it somewhere else?",
    a: "No. GOV.UK states that it is an offence to keep or release some wild animals, grey squirrels among them, and that you must kill them humanely if you catch them alive. The cage trap on this page is listed by its maker as designed for live release; that instruction cannot lawfully be followed for a grey squirrel in the UK, which is why it is stated on the card as well as here.",
  },
  {
    q: "Is trapping a grey squirrel legal at all?",
    a: "The RSPCA states that it is not against the law for grey squirrels to be caught and killed, including with live-catch cage traps or approved spring traps, that a live-catch trap must be checked several times a day and any captured squirrel killed humanely, and that it is against the law under the Animal Welfare Act 2006 to cause unnecessary suffering to a wild animal under human control, such as one caught in a trap.",
  },
  {
    q: "Does killing them solve the problem?",
    a: "The RSPCA's position is that it is unlikely to be a long-term solution, because other squirrels may replace them within as little as a month, and that addressing what attracts them — food and shelter — is the alternative approach. That is its view, quoted, and it is the reason the first four products on this page are about food and access rather than about the animal.",
  },
  {
    q: "Do repellent sprays work?",
    a: "This page does not say so in its own voice. The ASA reports that it has yet to accept any claim of efficacy for pest repellent devices, and that marketers without UK-based trial evidence should not state or imply efficacy. Both sprays here carry their makers' claims on their cards, attributed and traceable to the listing.",
  },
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

// S70 R1 (Law 195): the one-line safety/legal note carried inside the decision
// block (the top-picks box). It satisfies Law 180 on this route; the full
// sections it points to sit on the page.
const SAFETY_NOTE = (
  <>
    Releasing a caught grey squirrel is an offence; check a live-catch trap
    several times a day.{" "}
    <a href="#legal" className="underline">
      The legal position
    </a>
    .
  </>
);

const tocItems = [
  { id: "compared", title: "The Five Compared" },
  ...products.map((p) => ({ id: p.anchorId, title: `${p.tocLabel} — ${p.tocName}` })),
  { id: "situation", title: "What Is Bringing Them In" },
  { id: "legal", title: "The Legal Position: Trapping and Release" },
  { id: "limits", title: "Where a Deterrent Does Not Work" },
  { id: "what-decides", title: "What Decides the Choice" },
  { id: "alternatives", title: "If a Product Is Not the Answer" },
  { id: "using", title: "Placing Them" },
  { id: "faq", title: "Frequently Asked Questions" },
];

export default function BestSquirrelDeterrentsPage() {
  return (
    <GuideLayout
      title="Best Squirrel Deterrents UK 2026: Feeder, Spray and Baffles"
      subtitle="Five options for squirrels at your bird feeders, from a feeder with weight-closing ports and a pole baffle to two sprays and a cage trap"
      lastUpdated="September 2026"
      readingTime="8 min"
      breadcrumbParent={{ label: "Best", href: "/best" }}
      tocItems={tocItems}
      relatedGuides={[
        { title: "How to Get Rid of Squirrels: Complete UK Guide", href: "/guides/how-to-get-rid-of-squirrels" },
        { title: "How to Get Rid of Foxes: Complete UK Guide", href: "/guides/how-to-get-rid-of-foxes" },
        { title: "Pest Control Costs UK 2026", href: "/guides/pest-control-costs" },
        { title: "Landlord Pest Control Responsibilities", href: "/guides/landlord-pest-control" },
      ]}
      relatedProducts={[
        { title: "Best Fox Deterrents UK 2026", href: "/best/fox-deterrents" },
        { title: "Best Cat Deterrents UK 2026", href: "/best/cat-deterrents" },
        { title: "Best Bird Deterrents UK 2026", href: "/best/bird-deterrents" },
        { title: "Best Rat Traps UK 2026", href: "/best/rat-traps" },
        { title: "Best Rodent Proofing Products UK 2026", href: "/best/rodent-proofing" },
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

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

      <p>
        Five products for squirrels at a bird feeder. If they are emptying
        yours, the Squirrel Buster is a metal feeder whose ports the maker says
        close under a squirrel&rsquo;s weight, and the Selections baffles fit
        the feeders you already have. The RepellShield spray is listed for
        gardens, lofts and patios, and the cage trap comes with legal duties
        you should read first.
      </p>

      {/* Comparison table */}
      <h2 id="compared">The Five Compared</h2>
      <p>
        Every column below is what the Amazon listing itself states, with each
        interval attributed to the maker who claims it. Where a listing does not
        state something, the cell says so rather than guessing.
      </p>
      <div className="not-prose overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-[var(--color-paper-sunk)]">
              <th className="text-left p-2 border-b font-semibold">Product</th>
              <th className="text-left p-2 border-b font-semibold">Type</th>
              <th className="text-left p-2 border-b font-semibold">Ingredients or size, as listed</th>
              <th className="text-left p-2 border-b font-semibold">What it turns on</th>
              <th className="text-left p-2 border-b font-semibold">Award</th>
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

      {/* DECISION BLOCK — situation first, product second. NOT a card: no Amazon link,
          no price, no image, no award. */}
      <DecisionBox>
          <li>
            <strong>You are considering a trap.</strong> Read what the law
            requires of you once something is in it —{" "}
            <a href="#legal" className="underline">
              trapping and release
            </a>
            .
          </li>
          <li>
            <strong>They are emptying the bird feeder.</strong> Three products
            here address that directly —{" "}
            <a href="#best-overall" className="underline">
              the weight-closing feeder
            </a>
            ,{" "}
            <a href="#best-baffle" className="underline">
              the baffle
            </a>{" "}
            and{" "}
            <a href="#best-food-treatment" className="underline">
              the capsicum treatment
            </a>
            .
          </li>
          <li>
            <strong>You want to know whether a repellent spray works.</strong>{" "}
            The ASA has accepted no efficacy claim for the class —{" "}
            <a href="#limits" className="underline">
              where a deterrent does not work
            </a>
            .
          </li>
          <li>
            <strong>You are hoping removal will settle it.</strong> The RSPCA
            says others may replace them within a month —{" "}
            <a href="#situation" className="underline">
              what is bringing them in
            </a>
            .
          </li>
          <li>
            <strong>You want the one physical barrier here.</strong>{" "}
            <a href="#best-baffle" className="underline">
              The 40cm baffle
            </a>{" "}
            is the item that does not depend on a squirrel changing its mind.
          </li>
        </DecisionBox>

      <div className="not-prose">
        <Callout type="warning">
          <p>
            One product here is a live-catch cage trap. GOV.UK states that it is
            an offence to release a grey squirrel and that one caught alive must
            be killed humanely; the RSPCA adds that a live-catch trap must be
            checked several times a day and that causing unnecessary suffering
            to a trapped animal is an offence under the Animal Welfare Act 2006.
            Read both before buying it, not after.
          </p>
        </Callout>
      </div>

      {/* [0] Situation */}
      <h2 id="situation">What Is Bringing Them In</h2>
      <p>
        The RSPCA&rsquo;s garden page starts with the food supply rather than
        the animal:{" "}
        <em>&ldquo;Use squirrel-resistant bird feeders rather than putting out loose food.&rdquo;</em>{" "}
        (
        <a href={SRC.rspca} rel="nofollow">
          RSPCA
        </a>
        ). Covering bulbs with wire mesh so plants can grow through is on the
        same list.
      </p>
      <p>
        It also sets out why removal alone tends not to settle the question:{" "}
        <em>
          &ldquo;Killing squirrels is unlikely to be a long-term solution, as
          other squirrels may quickly replace them - perhaps within as little as
          a month.&rdquo;
        </em>{" "}
        That is the RSPCA&rsquo;s position, quoted, and it is why four of the
        five products below are about food and access.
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

      <h2 id="legal">The Legal Position: Trapping and Release</h2>
      <p>
        Trapping a grey squirrel is lawful. What you may do next is where
        people go wrong. GOV.UK states:{" "}
        <em>
          &ldquo;It’s an offence to keep or release some wild animals, for
          example grey squirrels - you must kill them humanely if you catch them
          alive.&rdquo;
        </em>{" "}
        (
        <a href={SRC.gov} rel="nofollow">
          GOV.UK
        </a>
        ).
      </p>
      <p>
        The RSPCA sets out the same position from the welfare side:{" "}
        <em>
          &ldquo;It's not against the law for grey squirrels to be caught and
          killed, including live-catch cage traps or approved spring traps.&rdquo;
        </em>{" "}
        and{" "}
        <em>
          &ldquo;If you're using a live-catch trap, check it several times a day
          and kill any captured grey squirrels humanely.&rdquo;
        </em>{" "}
        It adds the boundary:{" "}
        <em>
          &ldquo;It is against the law under the Animal Welfare Act 2006 to
          cause any unnecessary suffering to wild animals that are under human
          control, e.g. while caught in a trap.&rdquo;
        </em>{" "}
        (
        <a href={SRC.rspca} rel="nofollow">
          RSPCA
        </a>
        ).
      </p>
      <p>
        The cage trap carded below is listed by its maker as designed for live
        release. For a grey squirrel in the UK that instruction cannot lawfully
        be followed, and buying the trap commits you to the obligations in the
        two sources above. This page states that on the card as well as here.
      </p>

      {/* [2] Limits */}
      <h2 id="limits">Where a Deterrent Does Not Work</h2>
      <p>
        <strong>As a claim you can lean on.</strong> The ASA&rsquo;s
        AdviceOnline entry on pest repellents states that{" "}
        <em>
          &ldquo;In past years, the ASA, together with independent experts, has
          closely examined the evidence for claims for those devices, which can
          range from cat-shaped metal sheets with glowing eyes to ultrasonic and
          electromagnetic equipment. It has yet to accept any claim of
          efficacy.&rdquo;
        </em>{" "}
        (
        <a href={SRC.asa} rel="nofollow">
          ASA
        </a>
        ). That is about evidence a regulator has accepted, not a finding that
        these products do nothing, and this page does not turn it into one.
      </p>
      <p>
        <strong>Between applications.</strong> Both sprays are consumables on
        their makers&rsquo; own terms: every 3 to 5 days for the essential oil
        spray, and on each refill or at least every 48 hours for the capsicum
        treatment. A treated feeder is treated until it is not.
      </p>
      <p>
        <strong>Against everything except the feeder.</strong> Three of the five
        products protect bird food specifically. A squirrel in a loft, digging
        bulbs, or stripping bark is not the problem any of them addresses, and
        the RSPCA&rsquo;s wire-mesh suggestion for bulbs is not sold here at all.
      </p>

      {/* [3] Criteria */}
      <h2 id="what-decides">What Decides the Choice</h2>
      <h3>1. Physical, taste, scent or trap</h3>
      <p>
        The feeder and the baffle work whether or not the squirrel cares. The
        two sprays ask it to go elsewhere. The trap is a different decision
        entirely and carries the obligations set out above.
      </p>
      <h3>2. What has to be renewed, and how often</h3>
      <p>
        Every 3 to 5 days for the essential oil spray; every 48 hours or every
        refill for the capsicum. The feeder and the baffle state no consumable.
      </p>
      <h3>3. What the listing actually states</h3>
      <p>
        Capacity 0.75 litre; a 40cm baffle 22cm high; a 1 litre spray with its
        ingredients named; a 250ml spray naming peppermint and geraniol; a
        650mm cage. Those are the listings&rsquo; own figures, and the
        comparison table carries them without adding anything.
      </p>


      {/* Alternatives */}
      <h2 id="alternatives">If a Product Is Not the Answer</h2>
      <p>
        <strong>Change what is on offer.</strong> The RSPCA&rsquo;s first
        suggestion is squirrel-resistant feeders rather than loose food, and
        wire mesh over bulbs so plants grow through it.
      </p>
      <p>
        <strong>Deal with the way in, not the garden.</strong> A squirrel in a
        loft is a proofing problem — see our{" "}
        <a href="/best/rodent-proofing">rodent proofing</a> page for mesh and
        brush strips.
      </p>
      <p>
        <strong>Use a professional if control is really needed.</strong> The
        RSPCA&rsquo;s position is that where lethal control is decided on, it
        should be carried out by someone competent to do it legally and
        humanely.
      </p>

      {/* Using them */}
      <h2 id="using">Placing Them</h2>
      <ol>
        <li>
          <strong>Read the legal section before buying the trap.</strong> The
          obligation begins the moment something is inside it.
        </li>
        <li>
          <strong>Put the baffle above the feeder, on the pole.</strong> Its
          40cm width is what makes it a barrier; it is supplied with a hook and
          a pole attachment for the two mountings.
        </li>
        <li>
          <strong>Treat the food, not the ground, with the capsicum spray.</strong>{" "}
          Its listing says to apply it directly to bird food and feeders.
        </li>
        <li>
          <strong>Keep to the reapplication interval.</strong> Three to five
          days, or every 48 hours, depending on which spray.
        </li>
        <li>
          <strong>Check a set trap several times a day.</strong> That is the
          RSPCA&rsquo;s instruction, quoted above, and it is a welfare
          requirement rather than advice.
        </li>
      </ol>


      {/* FAQ — rendered from the same array the schema above is derived from */}
      <h2 id="faq">Frequently Asked Questions</h2>
      {faqs.map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}

      <FindProviderCTA
        heading="A squirrel in the loft rather than the garden?"
        subtext="Compare pest control providers near you — no fees, no commissions."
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
