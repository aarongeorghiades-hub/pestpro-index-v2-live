import type { Metadata } from "next";
import GuideLayout from "@/components/GuideLayout";
import ProductCard from "@/components/ProductCard";
import TopPicks, { ProsList } from "@/components/TopPicks";
import ShopCallout from "@/components/ShopCallout";
import FindProviderCTA from "@/components/FindProviderCTA";
import Callout from "@/components/Callout";
import DecisionBox from '@/components/DecisionBox';

// S68 R2 — ROLLOUT REBUILD to the R8 pattern. Title and H1 byte-unchanged. Award labels,
// rank numerals, anchor ids and card order UNCHANGED as ruled. The subtitle's "Our pick
// of the most effective" is held by the standing rule and reported.
//
// Card names were corrected against their listings at S67 R10 and S68 R1 (Trisiki,
// AKCHY, UNIQU). On 2026-12-11 B08ML78RC5 resolved to B0DQTB7P2P, titled as a 2-pack,
// and the Trisiki card follows that listing. The old page's "one in ten UK properties"
// BPCA figure, "spoke with professional pest controllers" and "trusted by pest
// controllers" are gone: 11 unsourced sentences deleted, none softened. Three G3 hits
// cleared.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Best Mouse Traps UK 2026: Snap Traps to Order Tonight",
    description:
      "A six-pack of snap traps to start with, a heavy-duty pair, a budget six-pack and live-catch cages. Direct Amazon UK links. The price is on Amazon.",
    alternates: { canonical: "https://pestproindex.com/best/mouse-traps" },
    openGraph: {
      title: "Best Mouse Traps UK 2026: Snap Traps to Order Tonight",
      description:
        "A six-pack of snap traps to start with, a heavy-duty pair, a budget six-pack and live-catch cages. Direct Amazon UK links. The price is on Amazon.",
      url: "https://pestproindex.com/best/mouse-traps",
      type: "article",
      siteName: "PestPro Index",
    },
  };
}

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Best Mouse Traps UK 2026: Snap Traps to Order Tonight",
  description:
    "A six-pack of snap traps to start with, a heavy-duty pair, a budget six-pack and live-catch cages. Direct Amazon UK links. The price is on Amazon.",
  datePublished: "2026-03-14",
  dateModified: "2026-12-12",
  author: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  publisher: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  mainEntityOfPage: { "@type": "WebPage", "@id": "https://pestproindex.com/best/mouse-traps" },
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
      name: "Best Mouse Traps UK 2026: Snap Traps to Order Tonight",
      item: "https://pestproindex.com/best/mouse-traps",
    },
  ],
};

// SOURCES. Quotations extracted by byte range and exact-matched before drafting
// (Law 164); each citation names the host actually read (S59-A). All four bodies were
// already banked (S67 R2, S67 R10) and kept under Law 175; none was re-fetched.
const SRC = {
  defra:
    "https://www.gov.uk/government/publications/code-of-practice-prevention-and-control-of-rodent-infestations-on-poultry-farms/code-of-practice-prevention-and-control-of-rodent-infestations-on-poultry-farms",
  oxford: "https://www.oxford.gov.uk/pest-control-advice/pest-control-advice-mice",
  hse: "https://www.hse.gov.uk/biocides/using/rodenticides.htm",
  rrag: "https://static1.squarespace.com/static/5f158ba75e2c117be4a3fc00/t/638637a4cfbdfc639f3829c3/1669740456569/2022_RRAG_RRAG+Mouse+Guideline+2022+PROOF.pdf",
  unl: "https://extensionpubs.unl.edu/publication/g1737/2007/html/view",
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

// Feature text and comparison cells from the banked listings' OWN bullets and detail
// rows (S52-E), fetched 2026-09-01. Maker claims are framed as the maker's.
const products: ProductRecord[] = [
  {
    anchorId: "best-overall",
    asin: "B01NB0QNPI",
    rank: 1,
    cardName: "ROSHIELD 6-Pack Mouse Trap",
    cardLabel: "Best Overall",
    features: [
      "Listed as 6 traps; number of pieces 6; target species Mouse, Rat",
      "The maker describes a high-strength spring, a sensitive trigger and a welded kill bar",
      "The maker says the trigger plate is larger than smaller alternatives",
      "Listed as usable inside Roshield rodent bait stations; indoor and outdoor",
    ],
    tableCells: ["ROSHIELD 6-Pack", "Snap trap; 6, as listed", "Best Overall"],
    h2Label: "Best Overall",
    h2Name: "ROSHIELD 6-Pack Mouse Trap",
    tocLabel: "Best Overall",
    tocName: "ROSHIELD 6-Pack",
    pick: "For several traps down at once: six snap traps that also fit Roshield bait stations.",
    blurb: "Our overall pick if you want several traps down at once. You get six snap traps, which the maker describes as having a high-strength spring, a sensitive trigger, a welded kill bar and a larger trigger plate than smaller alternatives. The listing also states they can sit inside Roshield bait stations, indoors or out.",
    pros: ["Six traps in the pack", "High-strength spring and welded kill bar, per the maker", "Larger trigger plate than smaller alternatives, the maker says", "Fits inside Roshield rodent bait stations"],
  },
  {
    anchorId: "best-heavy-duty",
    asin: "B0DQTB7P2P",
    rank: 2,
    cardName: "Trisiki 2-Pack Reusable Snap Trap",
    cardLabel: "Best Heavy Duty",
    features: [
      "Fetched title: Mouse Traps, 2 Pack Reusable Snap Traps that Kill Instantly",
      "Unit count 2; the maker's pack line reads 2x Mouse Traps",
      "The maker describes a detachable bait cup and ABS and steel; the material row reads Plastic",
      "Item weight listed as 110 g; colour black",
    ],
    tableCells: ["Trisiki 2-Pack", "Snap trap; 2, as the title states", "Best Heavy Duty"],
    h2Label: "Best Heavy Duty",
    h2Name: "Trisiki 2-Pack Reusable Snap Trap",
    tocLabel: "Best Heavy Duty",
    tocName: "Trisiki 2-Pack",
    pick: "A 2-pack of reusable snap traps, with a detachable bait cup the maker describes.",
    blurb: "The title is a 2-pack of reusable snap traps. The maker describes a detachable bait cup and ABS and steel; the material row reads Plastic, and the item weight is listed as 110 g. There is no target-species row on this listing.",
    pros: ["Two traps in the pack", "Detachable bait cup, per the maker", "ABS and steel, per the maker; material row reads Plastic", "Item weight listed as 110 g"],
  },
  {
    anchorId: "best-budget",
    asin: "B00HDVUTZA",
    rank: 3,
    cardName: "ASPECTEK 6-Pack Mouse Trap",
    cardLabel: "Best Budget",
    features: [
      "Listed as 6 traps; number of pieces 6; target species Mouse",
      "Material listed as plastic; the maker says it resists stains and odours",
      "Listed for indoor and outdoor placement",
      "Product dimensions listed as 9.8 x 4.5 x 5.5 cm",
    ],
    tableCells: ["ASPECTEK 6-Pack", "Snap trap; 6, as listed", "Best Budget"],
    h2Label: "Best Budget",
    h2Name: "ASPECTEK 6-Pack Mouse Trap",
    tocLabel: "Best Budget",
    tocName: "ASPECTEK 6-Pack",
    pick: "For several spots around the house: six compact plastic snap traps, indoors or out.",
    blurb: "Suits you if you want traps in several spots around the house, indoors or out: six small plastic snap traps with Mouse as the only listed target species. The maker says the plastic resists stains and odours.",
    pros: ["Six traps in the pack", "Plastic the maker says resists stains and odours", "Listed for indoor and outdoor placement", "Compact: 9.8 x 4.5 x 5.5 cm as listed"],
  },
  {
    anchorId: "best-humane",
    asin: "B0CP847PTB",
    rank: 4,
    cardName: "ROSHIELD Humane Mouse Trap 2-Pack",
    cardLabel: "Best Humane",
    features: [
      "Unit count listed as 2; target species listed as mouse",
      "The maker says the traps catch mice alive, with air holes and a bait door plus a spring-mounted door",
      "Listed for indoor and outdoor use, and as reusable",
      "Dimensions listed as 19 x 7 x 7.7 cm",
    ],
    tableCells: ["ROSHIELD Humane 2-Pack", "Live-catch trap; 2, as listed", "Best Humane"],
    h2Label: "Best Humane",
    h2Name: "ROSHIELD Humane Mouse Trap 2-Pack",
    tocLabel: "Best Humane",
    tocName: "ROSHIELD Humane 2-Pack",
    pick: "For catch and release: two live-catch traps the maker says catch mice alive.",
    blurb: "Our humane pick, for when you want to release the mouse. You get two traps, listed for mice, and the maker describes air holes, a bait door and a spring-mounted door. The listing says they are for indoor and outdoor use and can be used again.",
    pros: ["Two live-catch traps", "Maker says they catch mice alive", "Listed for indoor and outdoor use", "Dimensions listed as 19 x 7 x 7.7 cm"],
  },
  {
    anchorId: "best-easy-clean",
    asin: "B00C9UZQNK",
    rank: 5,
    cardName: "SWISSINNO Catch Alive Mouse Cage",
    cardLabel: "Best Reusable Humane",
    features: [
      "Unit count listed as 1; item type listed as Mouse Cage Trap Classic",
      "Material listed as wood; the title says the cage is wood and metal",
      "The maker says it is a live-catch trap for indoor or outdoor use, and that it is reusable",
      "Included components listed as 1 item",
    ],
    tableCells: ["SWISSINNO Catch Alive", "Live-catch cage; 1, as listed", "Best Reusable Humane"],
    h2Label: "Best Reusable Humane",
    h2Name: "SWISSINNO Catch Alive Mouse Cage",
    tocLabel: "Best Reusable Humane",
    tocName: "SWISSINNO Catch Alive",
    pick: "For catch and release indoors or out: one wooden live-catch cage.",
    blurb: "A humane cage for indoor or outdoor use, as the maker states. The pack is one trap, the material row reads wood, and the title describes it as wood and metal. The maker says it can be used again.",
    pros: ["One live-catch cage", "Material listed as wood", "Title describes wood and metal", "Listed for indoor and outdoor use"],
  },
];

// S70 R1 (Law 195): the one-line safety/legal note carried inside the decision
// block (the top-picks box). It satisfies Law 180 on this route; the full legal
// and safety sections sit below the picks.
const SAFETY_NOTE = (
  <>
    Break-back traps are exempt from approval. Near pets or children, set them
    inside a station.{" "}
    <a href="#legal" className="underline">
      The legal position
    </a>
    .
  </>
);

const tocItems = [
  { id: "compared", title: "The Five Traps Compared" },
  ...products.map((p) => ({ id: p.anchorId, title: `${p.tocLabel} — ${p.tocName}` })),
  { id: "situation", title: "The Gap Matters More Than the Trap" },
  { id: "legal", title: "The Legal Position on Mouse Traps" },
  { id: "limits", title: "Where a Trap Catches Nothing" },
  { id: "what-decides", title: "What Decides the Choice" },
  { id: "alternatives", title: "If Trapping Is Not the Answer" },
  { id: "using", title: "Setting and Placing Them" },
  { id: "faq", title: "Frequently Asked Questions" },
];


const NOT_IDEAL: Record<string, string> = {
  "B01NB0QNPI": "You want live catch. Two other traps on this page are listed as live-catch.",
  "B0DQTB7P2P": "You need a six-pack, or a listing that states a target species. This one is a 2-pack and the page notes it has no target-species row.",
  "B00HDVUTZA": "You need a listing that names rats as well as mice. Mouse is the only listed target species.",
  "B0CP847PTB": "You want a snap trap. This listing is live catch and release.",
  "B00C9UZQNK": "You want a snap trap, or more than one trap in the pack. This listing is one wooden live-catch cage.",
};


const faqs = [
  { q: "What are the best mouse traps for a UK home in 2026?", a: "On this page the ROSHIELD 6-Pack Mouse Trap is the overall pick when you want several snap traps down at once, and the Trisiki 2-Pack Reusable Snap Trap is the heavy-duty pair with a detachable bait cup. The ROSHIELD humane pair and the SWISSINNO cage are the live-catch options." },
  { q: "Are break-back mouse traps legal in the UK?", a: "This page quotes Defra: break-back traps commonly used against rats and mice are exempt from the requirement to be approved under the Spring Traps Approval Order. The three snap traps here are break-back traps. The page also says that what the law requires after a live-catch is not stated by any source read for the page." },
  { q: "Should I buy a snap trap or a humane mouse trap?", a: "Three of the five listings are snap traps and two are live-catch. The ROSHIELD humane pack is two traps the maker says catch mice alive. The SWISSINNO is one wooden cage, listed for indoor and outdoor use." },
  { q: "Why do I keep catching mice after I set traps?", a: "The page treats that as an open gap, not a fault in the trap. It quotes Oxford City Council: even gaps as small as 6mm, like those around pipes, can allow entry." },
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

export default function BestMouseTrapsPage() {
  return (
    <GuideLayout
      title="Best Mouse Traps UK 2026: Snap Traps to Order Tonight"
      subtitle="Snap traps and humane live-catch traps for mice, from a six-pack that fits bait stations to wooden cages for indoors or out."
      lastUpdated="December 2026"
      readingTime="7 min"
      breadcrumbParent={{ label: "Best", href: "/best" }}
      tocItems={tocItems}
      relatedProducts={[
        { title: "Best Rat Traps UK 2026", href: "/best/rat-traps" },
        { title: "Best Mouse Poison UK 2026", href: "/best/mouse-poison" },
        { title: "Best Rodent Proofing Products UK 2026", href: "/best/rodent-proofing" },
        { title: "Best Mouse Bait Stations UK 2026", href: "/best/mouse-bait-stations" },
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
        For UK homes in 2026, the best mouse traps are the ROSHIELD 6-Pack Mouse Trap for several traps down at once and the Trisiki 2-Pack Reusable Snap Trap for a reusable pair with a detachable bait cup.
      </p>

<p>
        Here are five mouse traps: three snap traps and two humane live-catch
        traps. The ROSHIELD six-pack is our overall pick if you want several
        traps down at once, and the Trisiki is a 2-pack of reusable snap traps
        with a detachable bait cup. For catch and release, the ROSHIELD humane pack is two traps and
        the SWISSINNO is one wooden cage.
      </p>

      {/* [16] Comparison table */}
      <h2 id="compared">The Five Traps Compared</h2>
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
                Type and count, as listed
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

      <p>
        A mouse trap catches the mouse that is in. Oxford City Council&rsquo;s
        advice is about the ones that are not yet:{" "}
        <em>
          &ldquo;Even gaps as small as 6mm, like those around pipes, can allow
          entry, so sealing these is crucial.&rdquo;
        </em>{" "}
        (
        <a href={SRC.oxford} rel="nofollow">
          Oxford City Council
        </a>
        ).
      </p>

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

      {/* DECISION BLOCK — situation first. The gap line, the legal line and the
          catches-nothing line sit ABOVE the product lines. No Amazon link, no price, no
          image, no award. */}
      <DecisionBox>
          <li>
            <strong>You keep catching mice and they keep coming.</strong> That
            is a gap, not a trap &mdash;{" "}
            <a href="#situation" className="underline">
              the gap matters more than the trap
            </a>
            .
          </li>
          <li>
            <strong>You want to know what the law allows.</strong> Break-back
            traps sit in a named place in the spring trap rules &mdash;{" "}
            <a href="#legal" className="underline">
              the legal position
            </a>
            .
          </li>
          <li>
            <strong>You are choosing between a trap and poison.</strong> HSE
            asks for other methods first, and RRAG says why mice are a special
            case &mdash;{" "}
            <a href="#alternatives" className="underline">
              if trapping is not the answer
            </a>
            .
          </li>
          <li>
            <strong>You want a trap that does not kill.</strong> Two of the
            five are listed as live-catch &mdash;{" "}
            <a href="#best-humane" className="underline">
              the humane traps
            </a>
            .
          </li>
        </DecisionBox>

      {/* [0] Situation */}
      <h2 id="situation">The Gap Matters More Than the Trap</h2>
      <p>
        Defra&rsquo;s code describes what you are up against:{" "}
        <em>
          &ldquo;They can pass through very small gaps, and can jump
          significant distances and burrow in soil or other materials.&rdquo;
        </em>{" "}
        (
        <a href={SRC.defra} rel="nofollow">
          Defra
        </a>
        ). And what they do to a gap that is not quite big enough:{" "}
        <em>
          &ldquo;Both rats and mice can gnaw a range of materials including
          concrete, wood, soft metals and plastics and can create gaps below
          house doors to gain easy access.&rdquo;
        </em>{" "}
        Its instruction follows:{" "}
        <em>
          &ldquo;Buildings should be proofed as far as possible against rodent
          ingress&rdquo;
        </em>
        . Our <a href="/best/rodent-proofing">rodent proofing</a> page is that
        job; this page is the trap that comes after it.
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

      <h2 id="legal">The Legal Position on Mouse Traps</h2>
      <p>
        Spring traps generally need approval by order before use, and Defra
        names the exception:{" "}
        <em>
          &ldquo;Only spring traps approved under the Spring Traps Approval
          Order (or equivalent in Scotland , Wales and Northern Ireland ) may be
          used, although break back traps commonly used against rats and mice
          are exempt from the requirement to be approved.&rdquo;
        </em>{" "}
        The three snap traps on this page are break-back traps.
      </p>
      <p>
        The two live-catch traps are not spring traps at all. What the law
        says about the animal once caught is not something any source read for
        this page states, and it is not stated here.
      </p>

      {/* [2] Where it does not help */}
      <h2 id="limits">Where a Trap Catches Nothing</h2>
      <p>
        <strong>Where the bait is not on the trigger.</strong> Nebraska
        Extension on baited traps:{" "}
        <em>
          &ldquo;For baited traps, secure bait to the trigger with string or
          common glue.&rdquo;
        </em>{" "}
        (
        <a href={SRC.unl} rel="nofollow">
          University of Nebraska&ndash;Lincoln Extension
        </a>
        ). Loose bait is taken without the trap firing.
      </p>
      <p>
        <strong>Where the entry is still open.</strong> A trap in a house with
        a 6mm gap catches this week&rsquo;s mouse and next week&rsquo;s. That is
        the council&rsquo;s point above, and it is not a fault in the trap.
      </p>
      <p>
        <strong>Where it is the wrong size.</strong> Two listings here carry Rat
        as well as Mouse in their target species field, and one maker says its
        trap is larger than smaller alternatives. The listing states the size;
        the mouse does not read it.
      </p>

      {/* [3] Criteria */}
      <h2 id="what-decides">What Decides the Choice</h2>
      <h3>1. Kill or live catch, as listed</h3>
      <p>
        Three snap traps and two live-catch traps. The listing says which,
        and the table carries it.
      </p>
      <h3>2. How many in the pack</h3>
      <p>
        Six, two, six, two and one, in that order down the page. The Trisiki
        title is a 2-pack of reusable snap traps. The SWISSINNO listing is one cage.
      </p>
      <h3>3. What the listing says it is made of</h3>
      <p>
        ABS and steel, per the maker, for the Trisiki, whose material row reads
        Plastic; plastic for the ASPECTEK; the ROSHIELD humane pack does not
        state a material; wood for the SWISSINNO. The ROSHIELD snap listing states a
        welded kill bar and a high-strength spring rather than a material.
      </p>


      {/* [14] Alternatives */}
      <h2 id="alternatives">If Trapping Is Not the Answer</h2>
      <p>
        <strong>Poison is not the next step by default.</strong> HSE:{" "}
        <em>
          &ldquo;If you need to deal with a rodent problem, it is important to
          remember to consider other available control methods, such as those
          listed above, before reaching for anticoagulant products.&rdquo;
        </em>{" "}
        (
        <a href={SRC.hse} rel="nofollow">
          HSE
        </a>
        ). And with mice there is a further reason. RRAG:{" "}
        <em>
          &ldquo;The house mouse (Mus musculus) possesses a degree of natural
          resistance to anticoagulant rodenticides.&rdquo;
        </em>{" "}
        (
        <a href={SRC.rrag} rel="nofollow">
          Rodenticide Resistance Action Group
        </a>
        ). Our <a href="/best/mouse-poison">mouse poison</a> page carries what
        that means for the products.
      </p>
      <p>
        <strong>Proof first.</strong> Defra&rsquo;s instruction is above; the
        materials are on our <a href="/best/rodent-proofing">rodent proofing</a>{" "}
        page.
      </p>

      {/* [15] Using them */}
      <h2 id="using">Setting and Placing Them</h2>
      <ol>
        <li>
          <strong>Find the gap before you set the trap.</strong> Around pipes,
          under doors, per Oxford and Defra.
        </li>
        <li>
          <strong>Secure the bait to the trigger.</strong> String or glue, per
          Nebraska Extension.
        </li>
        <li>
          <strong>Set more than one.</strong> The packs here are six, two,
          six, two and two.
        </li>
        <li>
          <strong>Put a snap trap inside a station if pets or children are about.</strong>{" "}
          The Roshield listing states its traps fit its stations.
        </li>
      </ol>

      <div className="not-prose">
        <Callout type="info">
          <p>
            A trap that keeps catching is telling you about a gap. The
            council&rsquo;s 6mm is the figure to check against.
          </p>
        </Callout>
      </div>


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
        heading="Still catching mice every week?"
        subtext="An entry you cannot find is a survey job. Compare pest control providers near you, no fees and no commissions."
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
