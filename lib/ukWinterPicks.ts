import type { TopPick } from "@/components/TopPicks";

// Lead products for the UK winter guides. Copied from the matching /best page's
// own cardLabel, cardName, pick, pros and asin — not written from memory.
// Mice: app/(uk)/best/mouse-traps/page.tsx
// Rats: app/(uk)/best/rat-traps/page.tsx
// Moths: app/(uk)/best/moth-killers/page.tsx
// Squirrels: app/(uk)/best/squirrel-deterrents/page.tsx
// Fleas: app/(uk)/best/flea-treatments/page.tsx
// Silverfish: app/(uk)/best/silverfish-treatments/page.tsx

export type UkWinterKey = "mice" | "rats" | "moths" | "squirrels" | "fleas" | "silverfish";

export type UkWinterSet = {
  roundup: string;
  roundupLabel: string;
  picks: TopPick[];
};

export const UK_WINTER_PICKS: Record<UkWinterKey, UkWinterSet> = {
  mice: {
    roundup: "/best/mouse-traps",
    roundupLabel: "Compare every mouse trap",
    picks: [
      {
        label: "Best Overall",
        name: "ROSHIELD 6-Pack Mouse Trap",
        asin: "B01NB0QNPI",
        reason: "For several traps down at once: six snap traps that also fit Roshield bait stations.",
        bullets: [
          "Six traps in the pack",
          "High-strength spring and welded kill bar, per the maker",
          "Larger trigger plate than smaller alternatives, the maker says",
        ],
      },
      {
        label: "Best Heavy Duty",
        name: "Trisiki 2-Pack Reusable Snap Trap",
        asin: "B0DQTB7P2P",
        reason: "A 2-pack of reusable snap traps, with a detachable bait cup the maker describes.",
      },
      {
        label: "Best Budget",
        name: "ASPECTEK 6-Pack Mouse Trap",
        asin: "B00HDVUTZA",
        reason: "For several spots around the house: six compact plastic snap traps, indoors or out.",
      },
    ],
  },
  rats: {
    roundup: "/best/rat-traps",
    roundupLabel: "Compare every rat trap",
    picks: [
      {
        label: "Best Overall",
        name: "BATUUTAH XXL Rat Traps, 2 Pack",
        asin: "B0BWQ61ZL2",
        reason: "For most homes, indoors or out: two extra-large snap traps, listed for mice and rats.",
        bullets: [
          "Two traps in the pack",
          "Target species listed as Mouse and Rat",
          "Extra-large snap trap, per the title",
        ],
      },
      {
        label: "Best for Pet & Child Safety",
        name: "Mastertrap Rat Bait Station Box",
        asin: "B07W9FMLWF",
        reason: "For a house with a dog or small children: a snap trap behind a lid.",
      },
      {
        label: "Best Professional-Grade",
        name: "ROSHIELD 4-Pack Rat Trap",
        asin: "B071DJVBT4",
        reason: "For covering several runs at once: four reusable snap traps in one pack.",
      },
    ],
  },
  moths: {
    roundup: "/best/moth-killers",
    roundupLabel: "Compare moth killers",
    picks: [
      {
        label: "Best Overall",
        name: "Acana Hanging Moth Killer",
        asin: "B00BMO6HKA",
        reason: "For wardrobes: four lavender hanging units, each listed for up to 3 months.",
        bullets: [
          "Four hanging units in the pack",
          "Up to 3 months each, as listed",
          "Date wheel shows when each was opened",
        ],
      },
      {
        label: "Best Pheromone Trap",
        name: "London Moth Killer Pheromone Traps",
        asin: "B0CGB12XNN",
        reason: "If you're not sure you have clothes moths: ten pheromone sticky traps, 4 months each.",
      },
      {
        label: "Best Carpet Moth Spray",
        name: "Acana Carpet & Fabric Moth Killer Spray",
        asin: "B00E8I39EE",
        reason: "For damage in carpets and curtains: a 500ml spray listed for 25 sq metres.",
      },
    ],
  },
  squirrels: {
    roundup: "/best/squirrel-deterrents",
    roundupLabel: "Compare squirrel deterrents",
    picks: [
      {
        label: "Best Overall",
        name: "Jacobi Jayne Squirrel Buster Bird Feeder",
        asin: "B00BXLF3WU",
        reason: "If squirrels empty your feeder: ports the maker says close under a squirrel's weight.",
        bullets: [
          "0.75 litre seed capacity, metal and resin",
          "Maker describes ports that close under a squirrel's weight",
          "Perches and mounting hardware supplied",
        ],
      },
      {
        label: "Best Repellent Spray",
        name: "RepellShield Squirrel Repellent Spray 250ml",
        asin: "B08DDCJJ1N",
        reason: "For lofts, patios and spots a feeder can't cover: a 250ml plant-based spray.",
      },
      {
        label: "Best Baffle",
        name: "Selections Squirrel Proof Bird Feeder Baffle (Pack of 2)",
        asin: "B07KQJM334",
        reason: "To keep the feeders you have: two 40cm baffles with a hook and pole attachment.",
      },
    ],
  },
  fleas: {
    roundup: "/best/flea-treatments",
    roundupLabel: "Compare flea treatments",
    picks: [
      {
        label: "Best Overall",
        name: "Indorex Household Flea Spray 500ml",
        asin: "B00GKHI2PW",
        reason: "For fleas through the whole house: a growth-regulator spray, one can per 3-4 bedrooms.",
        bullets: [
          "Growth regulator pyriproxyfen listed with permethrin",
          "Maker claims up to 12 months prevention of egg and larvae development",
          "One 500ml can listed for a 3-4 bedroom house",
        ],
      },
      {
        label: "Best Powder",
        name: "Ready Steady Defend Household Flea Killer Powder 300g",
        asin: "B0CKWKR6XQ",
        reason: "For carpets and upholstery: a 300g powder listing permethrin at 0.5% w/w.",
      },
      {
        label: "Best Pet Brand",
        name: "Beaphar Household Flea Powder 300g",
        asin: "B0GYFJYRJ3",
        reason: "For fleas across a room or more: a 300g permethrin powder listed for up to 30 m².",
      },
    ],
  },
  silverfish: {
    roundup: "/best/silverfish-treatments",
    roundupLabel: "Compare silverfish treatments",
    picks: [
      {
        label: "Best Spray",
        name: "NOPE! CP Silverfish Killer Spray 500ml",
        asin: "B09RKLKZKZ",
        reason: "For skirting boards and corners: a 500ml cypermethrin spray the maker says lasts up to 3 months.",
        bullets: [
          "500ml, from the title",
          "Cypermethrin, named by the maker; strength not stated",
          "Up to 3 months, per the maker",
        ],
      },
      {
        label: "Best Trap",
        name: "Super Ninja Silverfish Trap (10-Pack)",
        asin: "B0BJKYJ9Z1",
        reason: "If you're not sure where they come from: ten glue traps, with no insecticide named.",
      },
      {
        label: "Best Long-Term Solution",
        name: "Pro Breeze 12L/Day Dehumidifier",
        asin: "B073XNK45P",
        reason: "For a damp room: a dehumidifier listed at 12 litres a day.",
      },
    ],
  },
};
