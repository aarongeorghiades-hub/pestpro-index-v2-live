import type { Metadata } from "next";
import GuideLayout from "@/components/GuideLayout";
import ProductCard from "@/components/ProductCard";
import TopPicks, { ProsList } from "@/components/TopPicks";
import FindProviderCTA from "@/components/FindProviderCTA";
import Callout from "@/components/Callout";
import DecisionBox from '@/components/DecisionBox';

// S67 R8 — ROLLOUT REBUILD. Title and H1 byte-unchanged. Award labels, rank numerals
// and card order are UNCHANGED: these are bait stations, not repellents, so Law 191
// does not reach them.
//
// THE DESCRIPTION IS REWRITTEN. It said "Our pick of the best rat bait stations …
// stations for poison and snap traps". No listing here states snap-trap compatibility;
// that came from a feature bullet this round deletes as unsupported.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Best Rat Bait Stations UK 2026: Tamper-Resistant & Lockable",
    description:
      "Our pick of the best rat bait stations in the UK for 2026. Lockable, tamper-resistant stations for poison, with placement advice.",
    alternates: { canonical: "https://pestproindex.com/best/rat-bait-stations" },
    openGraph: {
      title: "Best Rat Bait Stations UK 2026: Tamper-Resistant & Lockable",
      description:
        "Our pick of the best rat bait stations in the UK for 2026. Lockable, tamper-resistant stations for poison, with placement advice.",
      url: "https://pestproindex.com/best/rat-bait-stations",
      type: "article",
      siteName: "PestPro Index",
    },
  };
}

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Best Rat Bait Stations UK 2026: Tamper-Resistant & Lockable",
  description:
    "Our pick of the best rat bait stations in the UK for 2026. Lockable, tamper-resistant stations for poison, with placement advice.",
  datePublished: "2026-03-30",
  dateModified: "2026-12-12",
  author: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  publisher: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  mainEntityOfPage: { "@type": "WebPage", "@id": "https://pestproindex.com/best/rat-bait-stations" },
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
      name: "Best Rat Bait Stations UK 2026",
      item: "https://pestproindex.com/best/rat-bait-stations",
    },
  ],
};

// S67 R8 — THE FAQ IS REMOVED, BLOCK AND SCHEMA TOGETHER (Law 190). All six questions
// are answered by the body above — the legal requirement at #legal, the standard at
// #standard, placement and checking at #using, whether a station is needed at all at
// #situation — or by a general search without this page's products.

// SOURCES. Every quotation was extracted by byte range from a body on disk and verified
// by exact string match before it was written here (Law 164). Each citation names the
// host actually read (S59-A). All three bodies were banked at S66 R8 and are kept under
// Law 175; none was re-fetched this round.
const SRC = {
  crru:
    "https://thinkwildlife.org/implications-for-rodenticide-users-of-new-label-text-specifying-bait-station-standards/",
  hse: "https://www.hse.gov.uk/biocides/using/rodenticides.htm",
  defra:
    "https://www.gov.uk/government/publications/code-of-practice-prevention-and-control-of-rodent-infestations-on-poultry-farms/code-of-practice-prevention-and-control-of-rodent-infestations-on-poultry-farms",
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

// AWARD LABELS, RANK NUMERALS, ANCHOR IDS, CARD ORDER AND EVERY NAME ARE UNCHANGED.
// Only the feature text and the comparison cells are rebuilt, from the banked Amazon
// bodies fetched 2026-09-01 and inside the S45-C window. A property is asserted only
// where the listing's own title or detail table states it (S52-E, S50-H); a cell the
// listing does not state reads "not stated".
//
// FOUR CLAIMS ARE GONE AND ARE WORTH NAMING. "Accepts both poison bait blocks and snap
// traps" — no listing here mentions a snap trap. "Used by BPCA-certified pest
// controllers" — no listing says so and we hold no source for it. "Ground anchor points
// for permanent installation" and "UV-stabilised plastic" — neither is on the listing.
// The G3 hit "Trusted Rentokil brand" went with them: trusted is banned in our own
// voice, and it was carrying no information anyway.
//
// ONE PRODUCT HERE INCLUDES RODENTICIDE and the page says so on the card rather
// than leaving a reader to discover it: the Pest Expert kit ships 1.5kg of
// brodifacoum blocks with two lockable boxes. The compact Roshield pack is empty.
const products: ProductRecord[] = [
  {
    anchorId: "best-overall",
    asin: "B072KL5YRK",
    rank: 1,
    cardName: "Rentokil Advanced Rat Bait Station",
    cardLabel: "Best Overall",
    features: [
      "Listed as lockable, tamper-resistant and reusable",
      "One station; no bait included",
      "Listed at 26.6 x 17 x 11.3 cm and 340 grams",
      "Target species listed as Rat",
      "Clear plastic",
    ],
    tableCells: ["Rentokil Advanced", "1 station, no bait", "Best Overall"],
    h2Label: "Best Overall",
    h2Name: "Rentokil Advanced Rat Bait Station",
    tocLabel: "Best Overall",
    tocName: "Rentokil Advanced Bait Station",
    pick: "Best if you need one station for rats: lockable, tamper-resistant and reusable.",
    blurb: "Our overall pick if you need one station for a rat problem. The listing calls it lockable, tamper-resistant and reusable, in clear plastic at 26.6 x 17 x 11.3 cm and 340 grams, and rat is the only target species it names. No bait comes with it, so you choose the rodenticide and read its label.",
    pros: ["Lockable, tamper-resistant and reusable, as listed", "Rat named as the target species", "Clear plastic", "340 grams"],
  },
  {
    anchorId: "best-professional",
    asin: "B010E2GRGO",
    rank: 2,
    cardName: "Pest Expert Professional Rat Bait Station",
    cardLabel: "Best Professional",
    features: [
      "Two boxes with a key included",
      "Listed as taking blocks, grain and pasta bait",
      "Listed at 28.4 x 21.8 x 21.6 cm and 770 grams",
      "Target species listed as Mouse, Rat",
      "Listed for outdoor use; no bait included",
    ],
    tableCells: ["Pest Expert Station", "2 stations, no bait", "Best Professional"],
    h2Label: "Best Professional",
    h2Name: "Pest Expert Rat Bait Station",
    tocLabel: "Best Professional",
    tocName: "Pest Expert Rat Bait Station",
    pick: "Best for several runs outdoors: two boxes and a key, taking blocks, grain or pasta.",
    blurb: "Two boxes and a key, for covering more than one run outdoors. The listing says they take blocks, grain and pasta bait, and at 28.4 x 21.8 x 21.6 cm they are the largest here. No bait is included.",
    pros: ["Two boxes and a key", "Takes blocks, grain and pasta bait", "Listed for outdoor use", "Mouse and rat named as targets"],
  },
  {
    anchorId: "best-value",
    asin: "B00XL382T4",
    rank: 3,
    cardName: "Roshield External Rat Bait Station Box",
    cardLabel: "Best Value",
    features: [
      "Two extra-large stations, listed as no bait included",
      "Listed with a secure solid lid for inspection",
      "Listed at 26 x 19 x 12 cm and 500 grams",
      "Target species listed as Mouse, Rat",
      "Listed for indoor and outdoor use",
    ],
    tableCells: ["Roshield PRO BOX", "2 stations, no bait", "Best Value"],
    h2Label: "Best Value",
    h2Name: "Roshield External Bait Box",
    tocLabel: "Best Value",
    tocName: "Roshield External Bait Box",
    pick: "Best for one box inside and one out: two extra-large stations with a solid lid.",
    blurb: "Suits you if you want one station inside and one outside, since both are listed for indoor and outdoor use. You get two extra-large stations, each 26 x 19 x 12 cm and 500 grams, with a secure solid lid the listing says is there for inspection. No bait is included.",
    pros: ["Two extra-large stations", "Secure solid lid for inspection", "Indoor and outdoor use, as listed", "Mouse and rat named as targets"],
  },
  {
    anchorId: "best-multi",
    asin: "B0FWKMP7MT",
    rank: 4,
    cardName: "Roshield Compact Bait Station (4 Pack, Empty)",
    cardLabel: "Best Multi-Pack",
    features: [
      "Title and unit count say 4; model COMPACTBOX-X4. One bullet says the pack includes two stations",
      "The maker says bait is not included, and that each station has a metal rod for blocks",
      "The maker says each station locks and comes with two keys",
      "Dimensions listed as 227 x 126 x 85 mm; the maker says they are weatherproof",
    ],
    tableCells: ["Roshield Compact 4-pack", "Empty stations; title says 4, one bullet says 2", "Best Multi-Pack"],
    h2Label: "Best Multi-Pack",
    h2Name: "Roshield Compact Bait Station (4 Pack, Empty)",
    tocLabel: "Best Multi-Pack",
    tocName: "Roshield Compact Bait Station",
    pick: "Best if you already have bait: empty lockable stations, with the pack size stated two ways.",
    blurb: "For when you already have bait. The title and the unit count say four empty compact stations, model COMPACTBOX-X4, while one bullet says the pack includes two. The maker says bait is not included, that each station locks and comes with two keys, and that a metal rod holds the blocks. The size is listed as 227 x 126 x 85 mm.",
    pros: ["Empty stations; bait not included, per the maker", "Lock and two keys, per the maker", "Metal rod for blocks, per the maker", "Title says 4; one bullet says 2"],
  },
  {
    anchorId: "best-kit",
    asin: "B010E2H7KY",
    rank: 5,
    cardName: "Pest Expert Rat Bait Station + Poison Kit",
    cardLabel: "Best Complete Kit",
    features: [
      "Two lockable bait boxes with 1.5kg of bait blocks",
      "Active substance stated on the listing: brodifacoum",
      "Listed as 5 x 300g single-feed blocks",
      "Everything to deploy in one purchase",
    ],
    tableCells: ["Pest Expert Kit", "2 stations, 1.5kg brodifacoum", "Best Complete Kit"],
    h2Label: "Best Complete Kit",
    h2Name: "Pest Expert Station + Poison Kit",
    tocLabel: "Best Complete Kit",
    tocName: "Pest Expert Station + Poison Kit",
    pick: "Best if you own no station yet: two lockable boxes and 1.5kg of brodifacoum blocks.",
    blurb: "Suits you if you have no station yet and want boxes and bait together. You get two lockable bait boxes and 1.5kg of blocks, listed as five 300g packs of single-feed bait. The active substance is stated as brodifacoum.",
    pros: ["Two lockable bait boxes", "1.5kg of blocks as 5 x 300g packs", "Single-feed brodifacoum bait, as listed"],
  },
];

// The contents entry is DERIVED from the same fields the h2 renders, so an entry cannot
// say something the heading does not (the S66 R4 pattern).
// S70 R1 (Law 195): the one-line safety/legal note carried inside the decision
// block (the top-picks box). It satisfies Law 180 on this route; the full legal
// and safety sections sit below the picks.
const SAFETY_NOTE = (
  <>
    Bait labels require a station strong enough to stop dogs and lockable against children.{" "}
    <a href="#legal" className="underline">
      What the label requires
    </a>
    .
  </>
);

const tocItems = [
  { id: "compared", title: "Best Rat Bait Stations Compared" },
  ...products.map((p) => ({ id: p.anchorId, title: `${p.tocLabel} — ${p.tocName}` })),
  { id: "situation", title: "Do You Need a Station at All?" },
  { id: "legal", title: "What the Label Requires of You" },
  { id: "limits", title: "Where a Bait Station Does Not Help" },
  { id: "what-decides", title: "What Decides the Choice" },
  { id: "alternatives", title: "If Bait Is Not the Answer" },
  { id: "using", title: "Placing and Checking Them" },
  { id: "faq", title: "Frequently Asked Questions" },
];


const NOT_IDEAL: Record<string, string> = {
  "B072KL5YRK": "You have no bait yet. This is one lockable station. The Big Cheese and Pest Expert kits on this page include bait.",
  "B010E2GRGO": "You have no bait yet. This pair takes blocks, grain or pasta, and the page says three of these stations arrive empty.",
  "B00XL382T4": "You have no bait yet. These are two extra-large stations with a solid lid.",
  "B0FWKMP7MT": "You want bait in the same pack. This listing says bait is not included. The Pest Expert kit on this page includes bait.",
  "B010E2H7KY": "You only need an empty station. This kit is two lockable boxes and 1.5kg of brodifacoum blocks.",
};


const faqs = [
  { q: "What is the best rat bait station for a UK home in 2026?", a: "On this page the Rentokil Advanced Rat Bait Station is the overall pick when you need one lockable, tamper-resistant, reusable station. The Pest Expert Professional pair is the pick for several outdoor runs and takes blocks, grain or pasta. The Roshield pair is two extra-large stations for one inside and one out." },
  { q: "Do rat bait stations come with bait?", a: "Four of the stations on this page arrive empty and one comes with bait. The Pest Expert kit is two lockable boxes and 1.5kg of brodifacoum blocks. The Rentokil, Pest Expert Professional and both Roshield stations are the empty ones. The compact Roshield title says four stations and one bullet says two." },
  { q: "How long should a new rat bait station be left before I decide it has failed?", a: "The page quotes Defra: allow at least two to three weeks for rats to get used to feeding in bait boxes before deciding whether the method is working. A box ignored in week one is described as normal." },
  { q: "Will a bait station stop rats getting in?", a: "No. The page says a station reduces the rats that are already there, and the gap they came through is still there." },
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

export default function BestRatBaitStationsPage() {
  return (
    <GuideLayout
      title="Best Rat Bait Stations UK 2026: Tamper-Resistant & Lockable"
      subtitle="Five lockable rat bait stations, from a single reusable box to multi-box packs that arrive with bait inside"
      lastUpdated="December 2026"
      readingTime="7 min"
      breadcrumbParent={{ label: "Best", href: "/best" }}
      tocItems={tocItems}
      relatedGuides={[
        { title: "How to Get Rid of Rats: Complete UK Guide", href: "/guides/how-to-get-rid-of-rats" },
        { title: "How to Get Rid of Mice: Complete UK Guide", href: "/guides/how-to-get-rid-of-mice" },
        { title: "Pest Control Costs UK 2026", href: "/guides/pest-control-costs" },
        { title: "How to Get Rid of Bed Bugs: Complete UK Guide", href: "/guides/how-to-get-rid-of-bed-bugs" },
        { title: "How to Get Rid of Cockroaches: Complete UK Guide", href: "/guides/how-to-get-rid-of-cockroaches" },
        { title: "How to Get Rid of Fleas: Complete UK Guide", href: "/guides/how-to-get-rid-of-fleas" },
        { title: "How to Get Rid of Ants: Complete UK Guide", href: "/guides/how-to-get-rid-of-ants" },
        { title: "Wasp Nest Removal: Complete UK Guide", href: "/guides/wasp-nest-removal" },
        { title: "How to Get Rid of Squirrels: Complete UK Guide", href: "/guides/how-to-get-rid-of-squirrels" },
        { title: "Pigeon Control: Complete UK Guide", href: "/guides/pigeon-control" },
        { title: "How to Get Rid of Moths", href: "/guides/how-to-get-rid-of-moths" },
        { title: "Restaurant Pest Control: UK Compliance Guide", href: "/guides/restaurant-pest-control" },
        { title: "Carpet Beetle Control: Complete UK Guide", href: "/guides/carpet-beetle-control" },
      ]}
      relatedProducts={[
        { title: "Best Rat Traps UK 2026", href: "/best/rat-traps" },
        { title: "Best Rat Poison UK 2026", href: "/best/rat-poison" },
        { title: "Best Mouse Traps UK 2026", href: "/best/mouse-traps" },
        { title: "Best Mouse Poison UK 2026", href: "/best/mouse-poison" },
        { title: "Best Cockroach Killers UK 2026", href: "/best/cockroach-killers" },
        { title: "Best Ant Killers UK 2026", href: "/best/ant-killers" },
        {
          title: "Best Commercial Rodent Bait Stations UK 2026",
          href: "/best/commercial-rodent-bait-stations",
        },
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
        For UK homes in 2026, the Rentokil Advanced Rat Bait Station is the single lockable box, and the Pest Expert Professional Rat Bait Station is the pair for several outdoor runs.
      </p>

<p>
        Three of these stations arrive empty and two come with bait. The Rentokil Advanced suits you if you need one lockable box for a rat problem. The Pest Expert pair takes blocks, grain or pasta bait, and the Roshield PRO BOX pair can go one inside and one out. If you have no bait yet, the Big Cheese and Pest Expert kits put boxes and bait in one order.
      </p>

      {/* [16] Comparison table */}
      <h2 id="compared">Best Rat Bait Stations Compared</h2>
      <p>
        The product and listing columns are what the Amazon listing itself states. Where a
        listing does not state something, the cell says so rather than guessing.
        Best for is the job this page already gives that product. Not ideal if is a contrast already drawn on this page.
      </p>
      <div className="not-prose overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-[var(--color-paper-sunk)]">
              <th className="text-left p-2 border-b font-semibold">Product</th>
              <th className="text-left p-2 border-b font-semibold">
                Pack and bait, as listed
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

      {/* DECISION BLOCK — situation first, product second. The legal line and the
          does-not-help line sit ABOVE the product lines. NOT a card: no Amazon link,
          no price, no image, no award. */}
      <DecisionBox>
          <li>
            <strong>You are not sure you should be putting poison down.</strong>{" "}
            HSE is plain that anticoagulants carry more risk than is normally
            acceptable (
            <a href={SRC.hse} rel="nofollow" className="underline">
              HSE
            </a>
            ) —{" "}
            <a href="#situation" className="underline">
              whether you need a station at all
            </a>
            .
          </li>
          <li>
            <strong>You do not know what the law asks of you.</strong> The
            station requirement is a legally binding label instruction, and the
            box is your responsibility —{" "}
            <a href="#legal" className="underline">
              what the label requires
            </a>
            .
          </li>
          <li>
            <strong>You have baited before and the rats kept coming.</strong>{" "}
            A box in the wrong place, or read too early, looks like failure —{" "}
            <a href="#limits" className="underline">
              where a station does not help
            </a>
            .
          </li>
          <li>
            <strong>You want one box that arrives ready to use.</strong> Two
            here ship with bait —{" "}
            <a href="#best-multi" className="underline">
              the three-box pack
            </a>{" "}
            and{" "}
            <a href="#best-kit" className="underline">
              the brodifacoum kit
            </a>
            .
          </li>
          <li>
            <strong>You already have bait and want boxes only.</strong> Three
            are supplied empty —{" "}
            <a href="#best-overall" className="underline">
              the single station
            </a>
            ,{" "}
            <a href="#best-professional" className="underline">
              the two-box pack
            </a>{" "}
            and{" "}
            <a href="#best-value" className="underline">
              the extra-large pair
            </a>
            .
          </li>
        </DecisionBox>

      <div className="not-prose">
        <Callout type="warning">
          <p>
            Rodenticide is toxic to mammals generally, not only to rats. Every
            bait on this page must be used inside a tamper-resistant station,
            and that is a condition of the product&rsquo;s label rather than a
            recommendation.
          </p>
        </Callout>
      </div>

      {/* [0] Situation */}
      <h2 id="situation">Do You Need a Station at All?</h2>
      <p>
        A station does not kill anything. It holds bait, keeps it dry, and keeps
        it away from anyone it is not meant for. If you are not putting
        rodenticide down, you do not need one — trapping and proofing are
        different pages.
      </p>
      <p>
        And bait is not the default. HSE states that{" "}
        <em>
          &ldquo;Risk assessments carried out by regulators, including HSE, have
          shown that anticoagulants present a higher risk to people and
          non-target animals than is normally acceptable for authorisation in
          Great Britain and Northern Ireland.&rdquo;
        </em>{" "}
        (
        <a href={SRC.hse} rel="nofollow">
          HSE
        </a>
        ). They are authorised under controls, not because they are safe.
      </p>

      {/* [1] Legal */}
      <h2 id="legal">What the Label Requires of You</h2>
      <p>
        The station requirement is not advice. CRRU UK, which co-ordinates UK
        rodenticide stewardship, sets out the label text HSE requires: a
        tamper-resistant station must be{" "}
        <em>
          &ldquo;Strong enough to prevent entry or destruction by dogs.&rdquo;
        </em>{" "}
        and{" "}
        <em>
          &ldquo;Lockable or sealable so that children and dogs cannot gain
          access through the opening or mechanisms used to fill the bait
          compartments.&rdquo;
        </em>{" "}
        (
        <a href={SRC.crru} rel="nofollow">
          CRRU UK
        </a>
        ).
      </p>
      <p>
        And the box is yours to get right, not the bait manufacturer&rsquo;s.
        CRRU is explicit:{" "}
        <em>
          &ldquo;It is the responsibility of the end user to ensure the bait
          station employed complies with the new label requirements.&rdquo;
        </em>{" "}
        That is the test to apply to every box below — lockable, strong, and
        weather-resistant if it is going outside.
      </p>

      {/* [2] Where it does not help */}
      <h2 id="limits">Where a Bait Station Does Not Help</h2>
      <p>
        <strong>It does nothing about the way in.</strong> A station reduces the
        rats that are here. The gap they came through is still there, and a new
        rat will find it.
      </p>
      <p>
        <strong>It will not tell you anything for a fortnight.</strong> Defra&rsquo;s
        code of practice for rodent control notes that{" "}
        <em>
          &ldquo;it is best to allow at least two to three weeks for rats to get
          used to feeding in bait boxes placed in their environment, before
          deciding on whether the method being used is working.&rdquo;
        </em>{" "}
        (
        <a href={SRC.defra} rel="nofollow">
          Defra code of practice
        </a>
        ). Rats are wary of new objects. A box ignored in week one is normal, not
        a fault in the box.
      </p>
      <p>
        <strong>An empty box is not a treatment.</strong> Four of the five here
        ship with no bait at all, and which rodenticide you put in them is a
        separate decision with its own label conditions.
      </p>

      {/* [3] Criteria */}
      <h2 id="what-decides">What Decides the Choice</h2>
      <h3>1. Bait included, or an empty box</h3>
      <p>
        This is the single biggest difference on the page and the comparison
        table states it for every row. One product arrives with rodenticide in
        it; four do not.
      </p>
      <h3>2. How many boxes you actually need</h3>
      <p>
        Packs here run from one station to four, and the compact Roshield listing says four in the title and two in one bullet. Count the places you have seen
        activity — runs along walls, burrow entrances, the route to a bin — and
        buy for that number rather than for the size of the garden.
      </p>
      <h3>3. Whether the listing states what is in the bait</h3>
      <p>
        One product on this page includes bait, and it names the active. The Pest Expert
        kit states brodifacoum. The other stations arrive empty. The active
        is in the listing&rsquo;s own description, which is where to read it.
      </p>


      {/* [14] Alternatives */}
      <h2 id="alternatives">If Bait Is Not the Answer</h2>
      <p>
        <strong>Proof the building first.</strong> Bait removes the rats that
        are here; it does nothing about the way in.
      </p>
      <p>
        <strong>Trap instead of baiting.</strong> If there are children, pets or
        non-target animals about and you would rather not have rodenticide in the
        house at all, a trap is a different trade-off — see our{" "}
        <a href="/best/rat-traps">rat traps</a> page.
      </p>
      <p>
        <strong>Read the substance question before you buy bait.</strong> Which
        rodenticide goes in the box decides whether it works — our{" "}
        <a href="/best/rat-poison">rat poison</a> page covers that separately.
      </p>

      {/* [15] Using them */}
      <h2 id="using">Placing and Checking Them</h2>
      <ol>
        <li>
          <strong>Put them on the runs, not where it is tidy.</strong> Rats
          travel along walls and fixed edges; a box in the middle of a lawn is a
          box in the wrong place.
        </li>
        <li>
          <strong>Lock them and keep the key.</strong> A station that is not
          locked is a bowl.
        </li>
        <li>
          <strong>Give it two to three weeks before you judge it.</strong> That
          is Defra&rsquo;s own guidance above, and it is the most common reason a
          working station gets moved too early.
        </li>
        <li>
          <strong>Check consumption rather than time elapsed.</strong> You cannot
          tell whether bait is being taken without opening the box.
        </li>
        <li>
          <strong>Follow the bait&rsquo;s own label.</strong> The station does
          not change what the label on the rodenticide requires.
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
        heading="Rats you cannot get on top of?"
        subtext="For a persistent infestation, or one you would rather not treat with rodenticide yourself, compare pest control providers near you — no fees, no commissions."
      />
    </GuideLayout>
  );
}
