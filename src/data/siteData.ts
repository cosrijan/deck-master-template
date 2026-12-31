export interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  highlights: string[];
  image: string;
  width: number;
  height: number;
  alt: string;
  typicalRange: string;
}

export type PortfolioCategory =
  | 'All'
  | 'Composite Decks'
  | 'Wood Decks'
  | 'Pergolas & Patios'
  | 'Elevated & Stairs';

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All'>;
  sqft: string;
  material: string;
  timeline: string;
  warranty: string;
  highlight: string;
  description: string;
  highlights: [string, string, string];
  image: string;
  width: number;
  height: number;
  masonryWidth: number;
  masonryHeight: number;
  alt: string;
}

export interface MaterialComparisonRow {
  material: string;
  lifespan: string;
  maintenance: string;
  tier: string;
  bestFor: string;
}

export const TRUST_ITEMS = [
  'Licensed & Insured',
  'Permits & Code-Compliant Footings',
  '25-Year Composite Warranties',
  'Free On-Site Measurements',
] as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'composite-decking',
    title: 'Composite Decking (Trex / TimberTech)',
    shortDesc:
      'Fade-resistant capped composite boards with hidden fasteners, picture-frame borders, and 25–50 year manufacturer warranties.',
    fullDesc:
      'Built for homeowners who want to spend weekends enjoying the backyard instead of sanding and staining. We frame every composite deck at 12" or 16" on-center with joist tape flashing, mitered picture-frame trim, and hidden stainless fasteners.',
    highlights: [
      'Trex Transcend, Select & TimberTech AZEK lines',
      'Hidden fasteners with zero exposed deck screws',
      'Joist tape protection over pressure-treated framing',
      '25-to-50 year stain and fade warranties',
    ],
    image: '/images/two-level-composite-deck.webp',
    width: 1040,
    height: 780,
    alt: 'Multi-tone composite backyard deck with black aluminum railings and cedar pergola',
    typicalRange: '$45–$65 / sq ft installed',
  },
  {
    id: 'wood-decks',
    title: 'Pressure-Treated & Western Red Cedar Wood Decks',
    shortDesc:
      'Honest timber craftsmanship using kiln-dried #1 pressure-treated lumber or clear Western Red Cedar with clean joinery.',
    fullDesc:
      'Natural wood stays cool underfoot and brings classic warmth to any home. We source straight, structural-grade lumber, bolt ledgers with structural screws and proper flashing, and finish every stair stringer and fascia board cleanly.',
    highlights: [
      'Kiln-dried #1 southern yellow pine or Western Red Cedar',
      'Proper ledger flashing and deep frost-line concrete footings',
      'Custom wrap-around steps and built-in perimeter benches',
      'Ready for clear sealer or semi-transparent stain',
    ],
    image: '/images/cedar-wood-deck.webp',
    width: 800,
    height: 600,
    alt: 'Freshly stained Western Red Cedar deck with wide steps and built-in bench seating',
    typicalRange: '$28–$55 / sq ft installed',
  },
  {
    id: 'patios-pergolas',
    title: 'Covered Patios & Custom Timber Pergolas',
    shortDesc:
      'Heavy-timber cedar pergolas and solid-roof patio covers engineered for sun shade, airflow, and year-round dining.',
    fullDesc:
      'Turn an exposed slab or deck into an outdoor room you can use in midsummer heat. We build custom 6x6 and 8x8 Western Red Cedar pergolas with heavy-duty black powder-coated steel hardware, notched rafters, and optional polycarbonate or shingle roof covers.',
    highlights: [
      'True heavy-timber cedar posts, beams, and knee braces',
      'Powder-coated architectural post bases and through-bolts',
      'Engineered for local wind and snow load requirements',
      'Optional ceiling fan blocking and low-voltage lighting',
    ],
    image: '/images/covered-patio-pergola.webp',
    width: 800,
    height: 600,
    alt: 'Custom heavy-timber cedar pergola over a natural stone backyard patio with dining table',
    typicalRange: '$30–$60 / sq ft installed',
  },
  {
    id: 'multi-level-resurfacing',
    title: 'Multi-Level Decks, Railings, Stairs & Resurfacing',
    shortDesc:
      'Second-story structural decks, code-compliant black aluminum railings, wide staircases, and sound-frame resurfacing.',
    fullDesc:
      'Sloped yards and walkout basements require careful structural engineering. We handle full permit drawings, deep poured concrete piers, double-beam spans, and crisp black aluminum or cable railings—or resurface structurally sound existing frames.',
    highlights: [
      'Engineered second-story posts, beams, and lateral bracing',
      'Powder-coated aluminum, horizontal cable, or drink-rail tops',
      'Wide box steps with recessed low-voltage riser lights',
      'Honest frame inspection before recommending resurfacing',
    ],
    image: '/images/elevated-deck-stairs.webp',
    width: 800,
    height: 600,
    alt: 'Elevated second-story composite deck with black aluminum railings and wide staircase',
    typicalRange: 'Custom quote by elevation',
  },
];

export const MATERIAL_COMPARISON: MaterialComparisonRow[] = [
  {
    material: 'Pressure-Treated Wood',
    lifespan: '15–20 years',
    maintenance: 'Clean & seal every 2–3 years',
    tier: '$28–$42 / sq ft',
    bestFor: 'Budget-friendly durability & classic wood look',
  },
  {
    material: 'Western Red Cedar',
    lifespan: '20–25 years',
    maintenance: 'Wash & stain every 2–4 years',
    tier: '$35–$55 / sq ft',
    bestFor: 'Natural grain, splinter resistance & cooler surface',
  },
  {
    material: 'Capped Composite (Trex / TimberTech)',
    lifespan: '25–50 years',
    maintenance: 'Occasional soap & water rinse',
    tier: '$45–$65 / sq ft',
    bestFor: 'Zero staining, fade resistance & long-term value',
  },
  {
    material: 'Covered Patio & Cedar Pergola',
    lifespan: '25+ years',
    maintenance: 'Periodic timber stain every 4–5 years',
    tier: '$30–$60 / sq ft',
    bestFor: 'Shade, outdoor dining & all-season backyard use',
  },
];

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'All',
  'Composite Decks',
  'Wood Decks',
  'Pergolas & Patios',
  'Elevated & Stairs',
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'multi-tone-composite-pergola',
    title: 'Two-Level Composite Deck & Cedar Pergola',
    category: 'Composite Decks',
    sqft: '480 sq ft',
    material: 'TimberTech Composite + Cedar',
    timeline: '6 Build Days',
    warranty: '25-Yr Board · 5-Yr Labor',
    highlight: 'Picture-frame steps, black aluminum railings, custom 12x14 pergola',
    description:
      'Replaced a cracked concrete pad with an upper dining deck stepped down to a lounge terrace. Built on a 12" on-center subframe with dual-tone picture-frame trim.',
    highlights: [
      'Frost-depth concrete piers with elevated post bases',
      'Hidden stainless fasteners & mitered picture-frame border',
      '12×14 Western Red Cedar pergola & powder-coated railings',
    ],
    image: '/images/two-level-composite-deck.webp',
    width: 1040,
    height: 780,
    masonryWidth: 400,
    masonryHeight: 300,
    alt: 'Two-level multi-tone composite deck with black railings and cedar pergola',
  },
  {
    id: 'western-red-cedar-bench',
    title: 'Western Red Cedar Deck with Built-In Benches',
    category: 'Wood Decks',
    sqft: '320 sq ft',
    material: 'Clear Western Red Cedar',
    timeline: '4 Build Days',
    warranty: '5-Yr Workmanship',
    highlight: 'Full-width box stairs and wrap-around perimeter bench seating',
    description:
      'Constructed a low-profile timber entertaining platform over compacted gravel and poured concrete piers. Wrap-around bench seating removes railing clutter while keeping traffic open.',
    highlights: [
      'Kiln-dried Western Red Cedar decking & sealed cut ends',
      'Wrap-around mortised perimeter bench seating',
      'Full-width mitered box steps facing the main lawn',
    ],
    image: '/images/cedar-wood-deck.webp',
    width: 800,
    height: 600,
    masonryWidth: 400,
    masonryHeight: 500,
    alt: 'Freshly stained Western Red Cedar deck with wide steps and built-in bench seating',
  },
  {
    id: 'heavy-timber-patio-pergola',
    title: 'Heavy-Timber Cedar Pergola over Stone Patio',
    category: 'Pergolas & Patios',
    sqft: '280 sq ft',
    material: '6×6 & 8×8 Western Red Cedar',
    timeline: '3 Build Days',
    warranty: '5-Yr Structural Warranty',
    highlight: 'Notched beams, angled knee braces, black steel post bases',
    description:
      'Designed an architectural shade structure anchored cleanly into new poured footings beneath an existing flagstone patio. Angled rafter tails filter afternoon heat without darkening nearby windows.',
    highlights: [
      '6×6 rough-sawn cedar posts anchored to buried concrete piers',
      'CNC-notched rafters & lagged 45-degree knee braces',
      'Satin-matte architectural steel post bases & carriage hardware',
    ],
    image: '/images/covered-patio-pergola.webp',
    width: 800,
    height: 600,
    masonryWidth: 400,
    masonryHeight: 400,
    alt: 'Custom heavy-timber cedar pergola over a stone and concrete backyard patio',
  },
  {
    id: 'second-story-walkout-deck',
    title: 'Second-Story Elevated Deck & Wide Staircase',
    category: 'Elevated & Stairs',
    sqft: '360 sq ft',
    material: 'Trex Transcend Composite',
    timeline: '7 Build Days',
    warranty: '25-Yr Board · 5-Yr Labor',
    highlight: 'Deep poured concrete piers, dry patio below, wide 5-foot stairs',
    description:
      'Engineered an elevated walkout platform tied into a multi-story ledger with engineered structural screws and metal Z-flashing. Wide five-foot stairs open cleanly onto the lower backyard patio.',
    highlights: [
      'Deep 42" frost-depth concrete footings & steel-reinforced beams',
      'Multi-layer butyl flashing & double joist-hanger hardware',
      'Five-foot open stair run with continuous graspable handrail',
    ],
    image: '/images/elevated-deck-stairs.webp',
    width: 800,
    height: 600,
    masonryWidth: 500,
    masonryHeight: 400,
    alt: 'Elevated second-story composite deck with black railings and wide stairs',
  },
  {
    id: 'picture-frame-resurfacing',
    title: 'Mitered Composite Resurfacing & Step Lighting',
    category: 'Composite Decks',
    sqft: '260 sq ft',
    material: 'Capped Composite + LED Risers',
    timeline: '3 Build Days',
    warranty: '25-Yr Fade & Stain · 5-Yr Labor',
    highlight: '45-degree picture-frame corners, hidden clips, low-voltage step lights',
    description:
      'Stripped weathered pine boards down to a structurally sound subframe, leveled every joist crown, and wrapped framing in waterproof butyl tape before laying capped composite planks.',
    highlights: [
      'Full joist inspection, blocking additions & butyl joist tape',
      'Tight 45-degree picture-frame corners with color-matched Cortex plugs',
      'Warm 2700K recessed low-voltage LED stair riser lighting',
    ],
    image: '/images/deck-resurfacing-detail.webp',
    width: 800,
    height: 600,
    masonryWidth: 400,
    masonryHeight: 500,
    alt: 'Close-up of mitered composite deck boards with hidden fasteners and LED step light',
  },
  {
    id: 'wrap-around-family-deck',
    title: 'Ground-Level Cedar & PT Wrap-Around Deck',
    category: 'Wood Decks',
    sqft: '420 sq ft',
    material: 'Cedar Decking + PT Subframe',
    timeline: '5 Build Days',
    warranty: '5-Yr Workmanship',
    highlight: 'Dual sliding-door access, corner mitered steps, clean lawn transition',
    description:
      'Linked two separate rear patio doors into one unified multi-zone gathering space built over compacted stone drainage fabric. Ground-level step skirts tie cleanly into perimeter landscaping.',
    highlights: [
      'Ground-contact #1 pressure-treated joists spaced 16" on-center',
      'Dual-entry step landing connecting both rear sliding doors',
      'Ventilated skirting & stone splash-block perimeter border',
    ],
    image: '/images/backyard-patio-living.webp',
    width: 720,
    height: 540,
    masonryWidth: 400,
    masonryHeight: 300,
    alt: 'Ground-level wrap-around wood deck connecting cleanly to a suburban home',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'On-Site Measurement & Clear Quote',
    description:
      'We walk your backyard, check door heights, grade slope, and utility lines, then hand you an itemized written quote with exact material options—no guesswork or hidden add-ons.',
  },
  {
    step: '02',
    title: 'Permits, Footings & Structural Framing',
    description:
      'We pull required local building permits, call for utility locates, pour code-compliant concrete footings below frost depth, and frame every beam and ledger to pass inspection.',
  },
  {
    step: '03',
    title: 'Clean Finish Work & Final Walkthrough',
    description:
      'Tight miter joints, plumb railings, swept job sites each evening, and a final walkthrough together before you sign off on your new outdoor space.',
  },
] as const;

export const REVIEWS = [
  {
    name: 'Mark & Heather D.',
    project: '420 sq ft Composite Deck + Stairs',
    quote:
      'Their ballpark estimator was right on the money. The crew pulled our city permit, showed up on time every morning, and the mitered picture-frame border looks like indoor hardwood.',
  },
  {
    name: 'David R.',
    project: '14×16 Cedar Pergola over Patio',
    quote:
      'Solid 6×6 cedar posts, zero wobble, and they left the yard spotless. Straightforward pricing without any high-pressure sales pitch.',
  },
  {
    name: 'Sarah K.',
    project: 'Second-Story Deck Replacement',
    quote:
      'Our old builder-grade deck was pulling away from the house. They tore it out, poured proper concrete piers, and built a rock-solid second-story deck that passed inspection on the first visit.',
  },
] as const;
