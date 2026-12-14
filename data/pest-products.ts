// Top-3 DIY products per pest, lifted from the matching /best/{category} page
// (rank 1-3 ProductCards). Source of truth for the product data remains the
// /best pages; this module mirrors their top three for the pest-page product
// block. Prices are stored as literal Unicode (entities normalised) because a
// .ts string is not HTML-entity-decoded the way JSX attributes are.
//
// Mapping (pest slug -> /best category):
//   rats -> rat-traps
//   mice -> mouse-traps
//   wasps -> wasp-killers
//   bed-bugs -> bed-bug-treatments
//   cockroaches -> cockroach-killers
//   ants -> ant-killers
//   fleas -> flea-treatments
//   foxes -> fox-deterrents
//   moths -> moth-killers
//   pigeons -> bird-deterrents

export interface PestProduct {
  name: string;
  asin: string;
  bestFor?: string;
  features: string[];
}

export const topProductsByPest: Record<string, PestProduct[]> = {
  'rats': [
    {
      name: 'BATUUTAH XXL Rat Traps, 2 Pack',
      asin: 'B0BWQ61ZL2',
      bestFor: 'Best Overall',
      features: ['Two extra-large snap traps; number of pieces listed as 2', 'Target species listed as Mouse, Rat'],
    },
    {
      name: 'Mastertrap Rat Bait Station Box',
      asin: 'B07W9FMLWF',
      bestFor: 'Best for Pet & Child Safety',
      features: ['A snap trap inside a box, one unit with a black lid', 'The maker describes a double-lock lid'],
    },
    {
      name: 'ROSHIELD 4-Pack Rat Trap',
      asin: 'B071DJVBT4',
      bestFor: 'Best Professional-Grade',
      features: ['Professional quality heavy-duty snap traps', '4-pack for multiple placement points'],
    },
  ],
  'mice': [
    {
      name: 'ROSHIELD 6-Pack Mouse Trap',
      asin: 'B01NB0QNPI',
      bestFor: 'Best Overall',
 features: ['Professional quality snap traps — 6-pack', ],
    },
    {
      name: 'Trisiki 2-Pack Reusable Snap Trap',
      asin: 'B0DQTB7P2P',
      bestFor: 'Best Heavy Duty',
      features: ['Titled as a 2-pack of reusable snap traps', 'The maker describes a detachable bait cup and ABS and steel'],
    },
    {
      name: 'ASPECTEK 6-Pack Mouse Trap',
      asin: 'B00HDVUTZA',
      bestFor: 'Best Budget Option',
      features: ['Reusable snap traps with professional design'],
    },
  ],
  'wasps': [
    {
      name: 'Rentokil Wasp Foam 300ml',
      asin: 'B000TAY2EQ',
      bestFor: 'Best Overall',
      features: ['4-meter jet spray for safe distance application', 'Professional strength formula'],
    },
    {
      name: 'Pest-X Pro Vortex Wasp Trap, 2 Pack',
      asin: 'B0H8XRYM9R',
      bestFor: 'Best Wasp Trap',
      features: ['Titled as a 2-pack with four attractant sachets', 'The maker says it uses lure alone and no poisons'],
    },
    {
      name: 'Nippon Wasp Nest Destroyer Foam 300ml',
      asin: 'B0086F8IVY',
      bestFor: 'Best Quick-Kill Spray',
      features: ['Permethrin and tetramethrin, per the listing', 'The maker says it treats a nest from up to 3 metres'],
    },
  ],
  'bed-bugs': [
    {
      name: 'Pest Expert Formula C+ Bed Bug Killer Spray 2 x 1L',
      asin: 'B076KQQT8F',
      bestFor: 'Best Overall',
      features: ['Professional strength spray with 12-week residual protection', 'HSE-approved formula used by pest controllers'],
    },
    {
      name: 'Pest Expert Formula P Bed Bug Powder 300g',
      asin: 'B010E2H2N6',
      bestFor: 'Best Powder',
      features: ['Permethrin-based insecticidal powder', 'Puffer pack for precise application into cracks and crevices'],
    },
  ],
  'cockroaches': [
    {
      name: 'Super Ninja Cockroach Traps, 12 Pack',
      asin: 'B0BQ3DGXQP',
      bestFor: 'Best for Monitoring',
      features: ['Twelve traps with food-bait glue; number of pieces 12', 'Target species listed as Cockroach; material listed as Paper'],
    },
  ],
  'ants': [
    {
      name: 'Nippon Ant Bait Station',
      asin: 'B001CJ11ZQ',
      bestFor: 'Best Overall',
      features: ['UK\'s #1 ant bait station — trusted for decades', 'Eliminates entire colonies including the queen'],
    },
    {
      name: 'Rentokil Ant Killer Gel (Twin Pack)',
      asin: 'B003YFSMHG',
      bestFor: 'Best Multi-Pack',
      features: ['Two gel stations', 'The maker says they contain honey and an insecticide, and names no active'],
    },
    {
      name: 'Nippon Ant Killer Powder 500g',
      asin: 'B000TAW39M',
      bestFor: 'Best Powder',
      features: ['Permethrin-based powder for direct nest treatment', 'Apply along ant runs, cracks and garden nest sites'],
    },
  ],
  'fleas': [
    {
      name: 'Indorex Household Flea Spray 500ml',
      asin: 'B00GKHI2PW',
      bestFor: 'Best Overall',
      features: ['12-month household flea protection', 'Contains IGR to break the flea life cycle'],
    },
    {
      name: 'Ready Steady Defend Household Flea Powder 300g',
      asin: 'B0CKWKR6XQ',
      bestFor: 'Best Powder',
      features: ['Permethrin 0.5% w/w, as listed', 'For carpets and upholstery; leave at least 2 hours, then vacuum'],
    },
    {
      name: 'Beaphar Household Flea Powder 300g',
      asin: 'B0GYFJYRJ3',
      bestFor: 'Best Pet Brand',
      features: ['Permethrin named on the listing', '10g per square metre, up to 30 m², as listed'],
    },
  ],
  'foxes': [
    {
      name: 'Scoot Fox Repellent Concentrate 100g',
      asin: 'B00FAMLXAE',
      bestFor: 'Best Scent Repellent',
      features: ['Mimics rival fox territorial marking', 'Non-toxic to pets and plants'],
    },
    {
      name: 'PestBye Jet Spray Motion-Activated Sprinkler',
      asin: 'B0153BJ7NQ',
      bestFor: 'Best Overall Deterrent',
      features: ['120-degree detection arc', 'Covers up to 100 sqm'],
    },
  ],
  'moths': [
    {
      name: 'Acana Hanging Moth Killer',
      asin: 'B00BMO6HKA',
      bestFor: 'Best Overall',
      features: ['Four hanging units protect an entire wardrobe', 'Kills moths, larvae, and eggs on contact'],
    },
    {
      name: 'London Moth Killer Pheromone Traps',
      asin: 'B0CGB12XNN',
      bestFor: 'Best Pheromone Trap',
      features: ['Ten sticky pheromone traps, as the listing title states', 'Listed for the common clothes moth'],
    },
    {
      name: 'Acana Carpet & Fabric Moth Killer Spray',
      asin: 'B00E8I39EE',
      bestFor: 'Best Carpet Moth Spray',
      features: ['Kills moths, larvae, and eggs on carpets and fabrics', 'Residual protection lasts up to three months after application'],
    },
  ],
  'pigeons': [
    {
      name: 'Defender Wide Plastic Bird Spikes (5m)',
      asin: 'B006Y9L57S',
      bestFor: 'Best Overall',
      features: ['Made in Devon by Defender (25+ years)', 'Wide design for ledges up to 20cm'],
    },
    {
      name: 'Stainless Steel Bird Spikes (3m)',
      asin: 'B07L19T8L4',
      bestFor: 'Best Budget',
      features: ['Stainless steel construction', '3 metre coverage'],
    },
    {
      name: 'Bird Barrier Optical Gel (24 Pack)',
      asin: 'B01MQSRJQ6',
      bestFor: 'Best Discreet',
      features: ['Multi-sensory deterrent (UV + smell + touch)', 'Discreet dishes only 2.5 inches wide'],
    },
  ],
};
