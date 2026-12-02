const BASE_URL = import.meta.env.BASE_URL;

export const ASSETS = {
  // === PORTRAITS ===
  'portrait-hero': {
    filename: 'portrait-hero.jpg',
    path: `${BASE_URL}assets/portrait-hero.jpg`,
    category: 'portrait',
    orientation: 'landscape',
    dimensions: { width: 1548, height: 870 },
    sourceFile: 'my photo but very cool.jpeg',
    usageNote:
      'Golden-hour sunset silhouette side-profile with glasses. Primary hero / editorial opener portrait.',
  },
  'portrait-dossier': {
    filename: 'portrait-dossier.jpg',
    path: `${BASE_URL}assets/portrait-dossier.jpg`,
    category: 'portrait',
    orientation: 'portrait',
    dimensions: { width: 1032, height: 1548 },
    sourceFile: 'my photo but zoom a little on the face.jpeg',
    usageNote:
      'Warm candid seated auditorium portrait (sweatshirt & festive headband). Primary Dossier / bio portrait.',
  },
  'portrait-casual-cafe': {
    filename: 'portrait-casual-cafe.jpg',
    path: `${BASE_URL}assets/portrait-casual-cafe.jpg`,
    category: 'portrait',
    orientation: 'portrait',
    dimensions: { width: 900, height: 1600 },
    sourceFile: 'my face - not so professional but nice.jpeg',
    usageNote:
      'Casual cafe portrait in wide-brim hat with neon-green Bearbrick backdrop. Secondary Dossier / Contact personality frame.',
  },
  'portrait-mountain-casual': {
    filename: 'portrait-mountain-casual.jpg',
    path: `${BASE_URL}assets/portrait-mountain-casual.jpg`,
    category: 'portrait',
    orientation: 'portrait',
    dimensions: { width: 1200, height: 1600 },
    sourceFile: 'me very professional.jpeg',
    usageNote:
      'Casual outdoor pine-forest portrait in red cap and sunglasses leaning on timber rail (ironically named in staging; casual lifestyle portrait).',
  },

  // === WORK PROOF ===
  'shosho-asu': {
    filename: 'shosho-asu.jpg',
    path: `${BASE_URL}assets/shosho-asu.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1600, height: 900 },
    moduleId: 'shosho-asu',
    sourceFile: 'shosho asu.jpeg',
    usageNote:
      'Product UI mockup plate pairing SHOSHO SaaS dashboard & Instantly AI with ASU desktop companion.',
  },
  'rbp-finivis': {
    filename: 'rbp-finivis.jpg',
    path: `${BASE_URL}assets/rbp-finivis.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 1280 },
    moduleId: 'rbp-megoforex',
    sourceFile:
      'Wikimedia Commons CC-BY-SA (Langen Foundation architectural glass pavilion at twilight; replaces mobile LinkedIn screenshot RBP FINIVIS.jpeg)',
    usageNote:
      'Sleek twilight architectural glass & concrete commercial frame representing RBP Finivis & MegoForex.',
  },
  'amarys-manali': {
    filename: 'amarys-manali.jpg',
    path: `${BASE_URL}assets/amarys-manali.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 1594 },
    moduleId: 'amarys-hygge',
    sourceFile:
      'Wikimedia Commons CC-BY-SA (Himachal Pradesh stone & timber cottage; replaces mobile Instagram screenshot amarys hotel.jpeg)',
    usageNote:
      'Warm Himalayan stone-and-timber boutique cottage architecture representing Amarys Boutique Stays & Hygge Home, Manali.',
  },
  'laxmi-01': {
    filename: 'laxmi-01.jpg',
    path: `${BASE_URL}assets/laxmi-01.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 1280 },
    moduleId: 'laxmi-eent',
    sourceFile: 'laxmi eent udyog/.../SEX03922.JPG',
    usageNote:
      'High-angle wide documentary shot of the brick drying yard showing thousands of raw bricks in geometric rows (15,000+ units/day scale).',
  },
  'laxmi-02': {
    filename: 'laxmi-02.jpg',
    path: `${BASE_URL}assets/laxmi-02.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 1119 },
    moduleId: 'laxmi-eent',
    sourceFile: 'laxmi eent udyog/.../RAN08270.jpg',
    usageNote:
      'Atmospheric dusk documentary frame of brickyard worker behind clay molding plinth and stacked brick walls.',
  },
  'laxmi-03': {
    filename: 'laxmi-03.jpg',
    path: `${BASE_URL}assets/laxmi-03.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 1280 },
    moduleId: 'laxmi-eent',
    sourceFile: 'laxmi eent udyog/.../SEX03728.JPG',
    usageNote:
      'Production floor team molding clay bricks along drying rows (70–80 person floor workforce proof).',
  },
  'laxmi-04': {
    filename: 'laxmi-04.jpg',
    path: `${BASE_URL}assets/laxmi-04.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 1280 },
    moduleId: 'laxmi-eent',
    sourceFile: 'laxmi eent udyog/.../SEX03740.JPG',
    usageNote:
      'Close-up documentary study of artisans shaping raw clay at the molding bed.',
  },
  'laxmi-05': {
    filename: 'laxmi-05.jpg',
    path: `${BASE_URL}assets/laxmi-05.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 1280 },
    moduleId: 'laxmi-eent',
    sourceFile: 'laxmi eent udyog/.../SEX03731.JPG',
    usageNote:
      'Raw clay earth-mound preparation with the brick kiln chimney on the horizon.',
  },
  'laxmi-06': {
    filename: 'laxmi-06.jpg',
    path: `${BASE_URL}assets/laxmi-06.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 1280 },
    moduleId: 'laxmi-eent',
    sourceFile: 'laxmi eent udyog/.../SEX03796.JPG',
    usageNote:
      'Tractor-trolley logistics hauling material along the kiln floor lane.',
  },
  'laxmi-07': {
    filename: 'laxmi-07.jpg',
    path: `${BASE_URL}assets/laxmi-07.jpg`,
    category: 'work',
    orientation: 'portrait',
    dimensions: { width: 1280, height: 1920 },
    moduleId: 'laxmi-eent',
    sourceFile: 'laxmi eent udyog/.../SEX03749.JPG (orientation corrected upright)',
    usageNote:
      'Upright portrait of the brick kiln chimney bearing the Laxmi Eent Devanagari mark above stacked bricks.',
  },
  'toto-infotainment': {
    filename: 'toto-infotainment.jpg',
    path: `${BASE_URL}assets/toto-infotainment.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1440, height: 900 },
    moduleId: 'toto-infotainment',
    sourceFile:
      'Toto Infotainment — Learn the Toto Language.html / live portal capture',
    usageNote:
      'Clean desktop hero capture of the Toto Infotainment portal (hometotoinfotainment.netlify.app).',
  },
  'tfps-crew': {
    filename: 'tfps-crew.jpg',
    path: `${BASE_URL}assets/tfps-crew.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 749 },
    moduleId: 'tfps-iitkgp',
    sourceFile: 'all tfps people.jpg',
    usageNote:
      'Full 80–100+ member TFPS IIT Kharagpur society group photograph in the auditorium.',
  },
  'tfps-core': {
    filename: 'tfps-core.jpg',
    path: `${BASE_URL}assets/tfps-core.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1920, height: 775 },
    moduleId: 'tfps-iitkgp',
    sourceFile: 'TFPS entire people.jpg',
    usageNote:
      'TFPS IIT Kharagpur core team group photograph in official society hoodies.',
  },
  'tfps-production-night': {
    filename: 'tfps-production-night.jpg',
    path: `${BASE_URL}assets/tfps-production-night.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1600, height: 1200 },
    moduleId: 'tfps-iitkgp',
    sourceFile: 'tfps movie kites wide angle.jpeg',
    usageNote:
      'Wide-angle nighttime water production still from TFPS shoot with masked figures and floating balloons.',
  },
  'tfps-illustration': {
    filename: 'tfps-illustration.jpg',
    path: `${BASE_URL}assets/tfps-illustration.jpg`,
    category: 'work',
    orientation: 'square',
    dimensions: { width: 736, height: 736 },
    moduleId: 'tfps-iitkgp',
    sourceFile: 'illustration for TFPS.jpg',
    usageNote:
      'Surrealist cinema collage illustration for TFPS featuring film reels, camera operator, vintage TV, and red poppy.',
  },
  'tfps-railtrack-study': {
    filename: 'tfps-railtrack-study.jpg',
    path: `${BASE_URL}assets/tfps-railtrack-study.jpg`,
    category: 'work',
    orientation: 'landscape',
    dimensions: { width: 1600, height: 1067 },
    moduleId: 'tfps-iitkgp',
    sourceFile: 'tafpas sexy .jpeg',
    usageNote:
      'Overhead editorial photography study for TFPS: subject lying between railway tracks surrounded by open notebooks.',
  },

  // === DOCS ===
  'toto-report': {
    filename: 'toto-report.pdf',
    path: `${BASE_URL}assets/toto-report.pdf`,
    category: 'doc',
    orientation: 'portrait',
    dimensions: null,
    moduleId: 'toto-infotainment',
    sourceFile:
      'Rendered from Toto Infotainment — Learn the Toto Language.html / live portal (staging toto infotainment.pdf was 0 bytes)',
    usageNote:
      'Multi-page printable PDF overview of the Toto Infotainment BTP language-preservation platform.',
  },

  // === AESTHETIC / MOOD ONLY (NEVER LABEL AS CLIENT WORK) ===
  'mood-red-shore': {
    filename: 'mood-red-shore.jpg',
    path: `${BASE_URL}assets/mood-red-shore.jpg`,
    category: 'aesthetic',
    orientation: 'landscape',
    dimensions: { width: 1632, height: 1224 },
    sourceFile: 'aesthetic photo .jpeg',
    usageNote:
      'AESTHETIC / MOOD ONLY — Minimalist figure in crimson on wet shoreline under storm clouds. Use strictly as visual atmosphere or background plate, never as client work.',
  },
  'mood-wires': {
    filename: 'mood-wires.jpg',
    path: `${BASE_URL}assets/mood-wires.jpg`,
    category: 'aesthetic',
    orientation: 'portrait',
    dimensions: { width: 1200, height: 1600 },
    sourceFile: 'another sexy image can use as background.jpeg',
    usageNote:
      'AESTHETIC / MOOD ONLY — Monochrome silhouette of three birds on a diagonal overhead wire. Use strictly for editorial dividers/backgrounds, never as client work.',
  },
  'mood-ai-lab': {
    filename: 'mood-ai-lab.jpg',
    path: `${BASE_URL}assets/mood-ai-lab.jpg`,
    category: 'aesthetic',
    orientation: 'square',
    dimensions: { width: 980, height: 980 },
    sourceFile: 'ai image from pinterest.jpg',
    usageNote:
      'AESTHETIC / MOOD ONLY — Stylized vector illustration of engineers maintaining an AI head & server rack. Use strictly as Lab / AI-systems decorative plate, never as client work.',
  },
  'mood-shosho-mascot': {
    filename: 'mood-shosho-mascot.jpg',
    path: `${BASE_URL}assets/mood-shosho-mascot.jpg`,
    category: 'aesthetic',
    orientation: 'landscape',
    dimensions: { width: 1600, height: 1428 },
    sourceFile: 'mascot for shosho.jpeg',
    usageNote:
      'AESTHETIC / MOOD ONLY — Playful levitating meditating wolf monk mascot over mountain ridge. Mood/easter-egg only, never label as product UI or client deliverable.',
  },
  'mood-tfps-mascot-01': {
    filename: 'mood-tfps-mascot-01.jpg',
    path: `${BASE_URL}assets/mood-tfps-mascot-01.jpg`,
    category: 'aesthetic',
    orientation: 'portrait',
    dimensions: { width: 1200, height: 1600 },
    sourceFile: 'tfps movie kites mascot .jpeg',
    usageNote:
      'AESTHETIC / MOOD ONLY — Surreal gauze-wrapped figure in white cloak against blue sky. Cinema mood plate only, never label as client work.',
  },
  'mood-tfps-mascot-02': {
    filename: 'mood-tfps-mascot-02.jpg',
    path: `${BASE_URL}assets/mood-tfps-mascot-02.jpg`,
    category: 'aesthetic',
    orientation: 'portrait',
    dimensions: { width: 1440, height: 1920 },
    sourceFile: 'tfps movie kites mascot again.jpeg',
    usageNote:
      'AESTHETIC / MOOD ONLY — Surreal gauze-wrapped figure tethered by red strings against sky. Cinema mood plate only, never label as client work.',
  },
};

export const ASSET_LIST = Object.entries(ASSETS).map(([id, entry]) => ({
  id,
  ...entry,
}));

export function getAssetById(id) {
  return ASSETS[id] || null;
}

export function getAssetsByCategory(category) {
  return ASSET_LIST.filter((asset) => asset.category === category);
}
