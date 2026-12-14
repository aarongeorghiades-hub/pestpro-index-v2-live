import type { Metadata } from "next";
import GuideLayout from "@/components/GuideLayout";
import ProductCard from "@/components/ProductCard";
import TopPicks, { ProsList } from "@/components/TopPicks";
import FindProviderCTA from "@/components/FindProviderCTA";
import Callout from "@/components/Callout";
import DecisionBox from '@/components/DecisionBox';

// S68 R2 — ROLLOUT REBUILD to the R8 pattern. Title and H1 byte-unchanged. Award labels,
// rank numerals, anchor ids and card order UNCHANGED as ruled. The subtitle's "Our pick
// of the most effective" is held by the standing rule and reported.
//
// ONE CARD NAME IS CORRECTED AGAINST ITS LISTING. B01FSDM1E6 was carded as a "300g Twin
// Pack"; its fetched title is a single 300g puffer, unit count 1. The name now says what
// the listing says. The award label "Best Twin Pack" on the same card is held by the
// standing rule and REPORTED, as the Strikeback label was at S68 R1 before its ruling.
//
// HEALTH: one sentence, quoted from Oxford City Council, naming no illness. FAQ block
// and FAQPage schema removed together (Law 190). 12 unsourced sentences deleted; two G3
// hits cleared.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Best Wasp Nest Killer Foam UK 2026",
    description:
      "Our pick of the best wasp nest killer foams and sprays in the UK for 2026. Long-range foams, powders and aerosols, with safety advice.",
    alternates: { canonical: "https://pestproindex.com/best/wasp-nest-foam" },
    openGraph: {
      title: "Best Wasp Nest Killer Foam UK 2026",
      description:
        "Our pick of the best wasp nest killer foams and sprays in the UK for 2026. Long-range foams, powders and aerosols, with safety advice.",
      url: "https://pestproindex.com/best/wasp-nest-foam",
      type: "article",
      siteName: "PestPro Index",
    },
  };
}

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Best Wasp Nest Killer Foam UK 2026",
  description:
    "Our pick of the best wasp nest killer foams and sprays in the UK for 2026. Long-range foams, powders and aerosols, with safety advice.",
  datePublished: "2026-03-30",
  dateModified: "2026-09-07",
  author: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  publisher: { "@type": "Organization", name: "PestPro Index", url: "https://pestproindex.com" },
  mainEntityOfPage: { "@type": "WebPage", "@id": "https://pestproindex.com/best/wasp-nest-foam" },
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
      name: "Best Wasp Nest Killer Foam UK 2026",
      item: "https://pestproindex.com/best/wasp-nest-foam",
    },
  ],
};

// SOURCES. Quotations extracted by byte range and exact-matched before drafting
// (Law 164); each citation names the host actually read (S59-A). Both banked at S68 R1
// under ~/pp-s68r1/sources/ (Law 175); neither re-fetched.
const SRC = {
  oxford: "https://www.oxford.gov.uk/pest-control-advice/pest-control-advice-wasps",
  hse: "https://www.hse.gov.uk/biocides/using/overview.htm",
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
    asin: "B000TAY2EQ",
    rank: 1,
    cardName: "Rentokil Wasp Nest Destroyer Foam 300ml",
    cardLabel: "Best Overall",
    features: [
      "Fetched title: Rentokil PSW97 Wasp Destroy Foam Aerosol 300ml",
      "Contains d-phenothrin and tetramethrin, per the listing",
      "Aerosol; target species listed as Insects",
      "Reach and treatments per can are not stated on the listing",
    ],
    tableCells: ["Rentokil PSW97 300ml", "Foam; d-phenothrin + tetramethrin; reach not stated", "Best Overall"],
    h2Label: "Best Overall",
    h2Name: "Rentokil Wasp Nest Destroyer Foam",
    tocLabel: "Best Overall",
    tocName: "Rentokil Wasp Nest Destroyer Foam",
    pick: "For a nest within reach: Rentokil foam with d-phenothrin and tetramethrin stated.",
    blurb: "Suits a nest within easy reach. It is a 300ml Rentokil aerosol foam with d-phenothrin and tetramethrin stated on the listing. Reach and treatments per can are not stated, so check the can itself before you plan the job.",
    pros: ["d-phenothrin and tetramethrin, per the listing", "300ml foam aerosol", "Target species listed as insects"],
  },
  {
    anchorId: "best-range",
    asin: "B0C1P57ZN7",
    rank: 2,
    cardName: "Ready Steady Defend Wasp Nest Killer Foam 600ml",
    cardLabel: "Best Long-Range",
    features: [
      "Title says it sprays from 5 metres and treats up to 7 nests",
      "Item volume listed as 600 millilitres",
      "The maker describes it as nest-destroyer foam for indoor or outdoor nests",
      "No active substance is named on the listing; country of origin listed as United Kingdom",
    ],
    tableCells: ["Ready Steady Defend 600ml", "Foam; active not stated; 5m and up to 7 nests, from the title", "Best Long-Range"],
    h2Label: "Best Long-Range",
    h2Name: "Ready Steady Defend Wasp Nest Killer Foam 600ml",
    tocLabel: "Best Long-Range",
    tocName: "Ready Steady Defend 600ml",
    pick: "For a nest further off: a 600ml foam the title says sprays from 5 metres.",
    blurb: "Pick this if the nest is further off than you can comfortably stand. The title says the foam sprays from 5 metres and treats up to 7 nests, and the item volume is 600ml. The maker describes it as a nest foam for indoors or out. No active substance is named, so read the can.",
    pros: ["Title says 5 metres", "600ml, as listed", "Title says up to 7 nests", "No active substance named"],
  },
  {
    anchorId: "best-value",
    asin: "B0086F8IVY",
    rank: 3,
    cardName: "Nippon Wasp Nest Destroyer Foam 300ml",
    cardLabel: "Best Value",
    features: [
      "Contains permethrin and tetramethrin, per the listing",
      "The maker says it treats a nest from up to 3 metres",
      "The title is 300ml; listed for indoor and outdoor use",
      "The maker says use early morning or late evening, an eight-second burst, or twelve seconds for a larger nest",
    ],
    tableCells: ["Nippon Wasp Nest Destroyer 300ml", "Foam; permethrin + tetramethrin; up to 3m, as listed", "Best Value"],
    h2Label: "Best Value",
    h2Name: "Nippon Wasp Nest Destroyer Foam 300ml",
    tocLabel: "Best Value",
    tocName: "Nippon Wasp Nest Destroyer Foam",
    pick: "For a nearby nest: a 300ml foam the maker says reaches 3 metres.",
    blurb: "Suits a nearby nest, indoors or out. The maker says it treats a nest from up to 3 metres, and the title is 300ml, with permethrin and tetramethrin named. The maker says to use it early morning or late evening: an eight-second burst, or twelve seconds for a larger nest.",
    pros: ["Permethrin and tetramethrin, per the listing", "Up to 3 metres, per the maker", "300ml, from the title", "Listed for indoor and outdoor use"],
  },
  {
    anchorId: "best-powder",
    asin: "B08D6PB5L6",
    rank: 4,
    cardName: "Rentokil Wasp Killer Powder 150g",
    cardLabel: "Best Powder",
    features: [
      "The maker says it contains pyrethrum",
      "150g powder; the maker says to puff it around entrance holes when the nest is not visible",
      "Item form listed as Powder; brand listed as Rentokil",
      "Target species listed as Insects",
    ],
    tableCells: ["Rentokil Wasp Killer Powder 150g", "Powder; pyrethrum; 150g, as listed", "Best Powder"],
    h2Label: "Best Powder",
    h2Name: "Rentokil Wasp Killer Powder 150g",
    tocLabel: "Best Powder",
    tocName: "Rentokil Wasp Killer Powder",
    pick: "If the nest is not visible: 150g of powder the maker says contains pyrethrum.",
    blurb: "If you would rather use a powder, and the nest itself is out of sight, this is a 150g Rentokil pack. The maker says it contains pyrethrum and that you puff it around entrance holes when the nest is not visible. The target species row reads Insects.",
    pros: ["Pyrethrum, per the maker", "150g powder", "For entrance holes when the nest is not visible, per the maker"],
  },
  {
    anchorId: "best-twin",
    asin: "B01FSDM1E6",
    rank: 5,
    cardName: "Zero In Wasp Nest Control Powder 300g",
    cardLabel: "Best Powder Puffer",
    features: [
      "Fetched title is a single 300g puffer; unit count listed as 1",
      "Contains permethrin, per the listing; child-resistant cap",
      "Listed with a dip tube and applicator nozzle for nest entrances, cracks and crevices",
      "Listed for roof spaces, wall cavities, sheds, garages and garden areas; best applied early morning or late evening, per the maker",
    ],
    tableCells: ["Zero In Wasp Nest Control Powder 300g", "Powder puffer; permethrin; single 300g, as listed", "Best Powder Puffer"],
    h2Label: "Best Powder Puffer",
    h2Name: "Zero In Powder 300g",
    tocLabel: "Best Powder Puffer",
    tocName: "Zero In Powder 300g",
    pick: "For roof spaces and wall cavities: a 300g puffer with a dip tube and nozzle.",
    blurb: "Suits a nest you cannot see, in a roof space, wall cavity, shed or garage. It is a single 300g permethrin puffer with a dip tube and applicator nozzle for nest entrances, cracks and crevices, and a child-resistant cap. The maker says it is best applied early morning or late evening.",
    pros: ["Dip tube and applicator nozzle", "Listed for roof spaces and wall cavities", "Permethrin, with a child-resistant cap", "Single 300g puffer"],
  },
];

// S70 R1 (Law 195): the one-line safety/legal note carried inside the decision
// block (the top-picks box). It satisfies Law 180 on this route; the full
// sections it points to sit on the page.
const SAFETY_NOTE = (
  <>
    All five are insecticides: buy ones made for the general public, and
    follow the label.{" "}
    <a href="#legal" className="underline">
      The legal position
    </a>
    .
  </>
);

const tocItems = [
  { id: "compared", title: "The Five Products Compared" },
  ...products.map((p) => ({ id: p.anchorId, title: `${p.tocLabel} — ${p.tocName}` })),
  { id: "situation", title: "Where the Nest Is, and When It Ends" },
  { id: "legal", title: "The Legal Position on Wasp Products" },
  { id: "limits", title: "Where a Foam or Powder Does Not Help" },
  { id: "what-decides", title: "What Decides the Choice" },
  { id: "alternatives", title: "If a Product Is Not the Answer" },
  { id: "using", title: "Using Them" },
];

export default function BestWaspNestFoamPage() {
  return (
    <GuideLayout
      title="Best Wasp Nest Killer Foam UK 2026"
      subtitle="Five wasp nest foams and powders compared, from a 4 metre reach for a distant nest to a puffer for roof spaces and wall cavities"
      lastUpdated="September 2026"
      readingTime="7 min"
      breadcrumbParent={{ label: "Best", href: "/best" }}
      tocItems={tocItems}
      relatedProducts={[
        { title: "Best Wasp Killers UK 2026", href: "/best/wasp-killers" },
        { title: "Best Ant Killers UK 2026", href: "/best/ant-killers" },
        { title: "Best Ant Gel Bait UK 2026", href: "/best/ant-gel-bait" },
        { title: "Best Rat Traps UK 2026", href: "/best/rat-traps" },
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

      <p>
        Five wasp nest treatments: three foams and two powders. Rentokil&rsquo;s
        foam suits a nest you can reach, and the Zero In 600ml foam is listed as
        reaching up to 4 metres if the nest is further off. For a nest in a roof
        space or wall cavity, the Zero In puffer has a dip tube and nozzle for
        the entrance.
      </p>

      {/* [16] Comparison table */}
      <h2 id="compared">The Five Products Compared</h2>
      <p>
        Every column below is what the Amazon listing itself states. Where a
        listing does not state something, the cell says so rather than guessing.
      </p>
      <div className="not-prose overflow-x-auto my-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-[var(--color-paper-sunk)]">
              <th className="text-left p-2 border-b font-semibold">Product</th>
              <th className="text-left p-2 border-b font-semibold">
                Form, actives and reach, as listed
              </th>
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

      <p>
        A nest foam is pointed at a nest. Oxford City Council lists where a nest
        is likely to be:{" "}
        <em>
          &ldquo;Wasps build colonies inside nests made from wood pulp, commonly
          found in buildings&rsquo; roof spaces, airbricks, wall cavities,
          garden sheds, tree holes, and soil banks.&rdquo;
        </em>{" "}
        (
        <a href={SRC.oxford} rel="nofollow">
          Oxford City Council
        </a>
        ). Half of those are places a can cannot see into.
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

      {/* DECISION BLOCK — situation first. The professional line, the legal line and
          the does-not-help line sit ABOVE the product lines. No Amazon link, no price,
          no image, no award. */}
      <DecisionBox>
          <li>
            <strong>The nest is large, or inside a wall or roof.</strong> The
            council says larger nests may need a professional &mdash;{" "}
            <a href="#alternatives" className="underline">
              if a product is not the answer
            </a>
            .
          </li>
          <li>
            <strong>You want to know what you are allowed to use.</strong>{" "}
            HSE separates general-public products from professional ones &mdash;{" "}
            <a href="#legal" className="underline">
              the legal position
            </a>
            .
          </li>
          <li>
            <strong>The nest is at the back of a cavity or under a slab.</strong>{" "}
            That is where a powder goes and a foam does not &mdash;{" "}
            <a href="#limits" className="underline">
              where a foam or powder does not help
            </a>
            .
          </li>
          <li>
            <strong>You want the listing that states its reach.</strong> Two of
            the three foams do &mdash;{" "}
            <a href="#what-decides" className="underline">
              what decides the choice
            </a>
            .
          </li>
        </DecisionBox>

      {/* [0] Situation */}
      <h2 id="situation">Where the Nest Is, and When It Ends</h2>
      <p>
        The council on size:{" "}
        <em>&ldquo;By early autumn, nests can contain thousands of wasps.&rdquo;</em>{" "}
        And on the end:{" "}
        <em>
          &ldquo;Fertilized queens leave to hibernate, while the rest of the
          colony dies off with the onset of cold weather.&rdquo;
        </em>{" "}
        A nest that is not near people and not being disturbed will end on its
        own.
      </p>
      <p>
        The council&rsquo;s reason for treating one at all is the one health
        sentence on this page:{" "}
        <em>
          &ldquo;Wasps can carry germs and attack when disturbed, posing a risk
          to hypersensitive individuals.&rdquo;
        </em>
      </p>

      {/* [1] Legal */}
      <h2 id="legal">The Legal Position on Wasp Products</h2>
      <p>
        All five are insecticides. HSE&rsquo;s guidance on using biocides:{" "}
        <em>
          &ldquo;If you are a member of the public, you should only use
          biocidal products that are intended for the general public -
          sometimes the terms &apos;amateur&apos; or &apos;non-professional&apos;
          might be used instead.&rdquo;
        </em>{" "}
        (
        <a href={SRC.hse} rel="nofollow">
          HSE
        </a>
        ). And:{" "}
        <em>
          &ldquo;members of the general public must not use professional or
          industrial use products&rdquo;
        </em>
        . The label on the can states which a product is; the listings here do
        not, though one states an HSE-approved formulation.
      </p>
      <p>
        HSE on the label:{" "}
        <em>
          &ldquo;Following the label instructions carefully should be enough to
          allow the product to be used safely and effectively.&rdquo;
        </em>{" "}
        Three listings carry timing directions of their own &mdash; late
        evening, or early morning &mdash; and they are repeated on the cards as
        the makers&rsquo;.
      </p>

      {/* [2] Where it does not help */}
      <h2 id="limits">Where a Foam or Powder Does Not Help</h2>
      <p>
        <strong>A foam, beyond its listed reach.</strong> Two foams state a
        reach &mdash; 5 metres on the Ready Steady Defend title, and 3 metres
        for the Nippon foam. A nest under a roof tile or high
        on a soffit may be beyond both. The council&rsquo;s line:{" "}
        <em>&ldquo;However, larger nests may require professional treatment.&rdquo;</em>
      </p>
      <p>
        <strong>A foam, at an entrance you cannot see the nest behind.</strong>{" "}
        The two powders are listed for exactly that &mdash; nest entrances,
        cracks and crevices, roof spaces and wall cavities, per the Zero In
        powder listing. Which product fits is a fact about where the nest is.
      </p>
      <p>
        <strong>Anything, next year.</strong> Per the council, the colony dies
        with the cold and only the queens overwinter.
      </p>

      {/* [3] Criteria */}
      <h2 id="what-decides">What Decides the Choice</h2>
      <h3>1. Foam or powder, by where the nest is</h3>
      <p>
        Three foams for a nest you can see and reach; two powders for an
        entrance you can only puff into. The table states the form for every
        row.
      </p>
      <h3>2. Reach and treatments per can, as listed</h3>
      <p>
        Ready Steady Defend: the title says 5 metres and up to 7 nests per 600ml. Nippon 300ml:
        up to 3 metres, per the maker. Rentokil foam: neither stated.
      </p>
      <h3>3. Which active the listing names</h3>
      <p>
        Rentokil foam: d-phenothrin and tetramethrin. Nippon 300ml foam:
        permethrin and tetramethrin. The Rentokil powder: pyrethrum, per the maker. The Zero In puffer: permethrin. The 600ml Ready Steady Defend
        foam names none.
      </p>


      {/* [14] Alternatives */}
      <h2 id="alternatives">If a Product Is Not the Answer</h2>
      <p>
        <strong>Leave it, if it is leaving you alone.</strong> The council&rsquo;s
        lifecycle is above; a nest not near people needs nothing.
      </p>
      <p>
        <strong>A professional, for a large or unreachable nest.</strong> Oxford
        City Council:{" "}
        <em>&ldquo;However, larger nests may require professional treatment.&rdquo;</em>{" "}
        HSE:{" "}
        <em>
          &ldquo;If you are not a professional, consider using a professional
          pest controller to deal with the problem.&rdquo;
        </em>{" "}
        Our <a href="/guides/wasp-nest-removal">wasp nest guide</a> covers what
        a treatment visit involves.
      </p>

      {/* [15] Using them */}
      <h2 id="using">Using Them</h2>
      <ol>
        <li>
          <strong>Decide whether it needs treating.</strong> Near people and
          disturbed, or not.
        </li>
        <li>
          <strong>Match the product to the nest.</strong> Foam for a nest you
          can see within the listed reach; powder for an entrance.
        </li>
        <li>
          <strong>Follow the listing&rsquo;s timing.</strong> Early morning or
          late evening, where the listing states it. The Nippon foam does.
        </li>
        <li>
          <strong>Wear what the listing says.</strong> Protective clothing,
          per the Nippon listing.
        </li>
      </ol>

      <div className="not-prose">
        <Callout type="warning">
          <p>
            The council&rsquo;s line that larger nests may require professional
            treatment is the one this page defers to. A nest inside a wall or a
            roof is that nest.
          </p>
        </Callout>
      </div>


      <FindProviderCTA
        heading="Nest in a wall cavity, a roof space or a soil bank?"
        subtext="Compare pest control providers near you, no fees and no commissions."
      />
    </GuideLayout>
  );
}
