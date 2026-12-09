// ─────────────────────────────────────────────────────────────
//  Portfolio content. Edit this file to change what the game shows.
//  Everything here is plain text: no HTML.
// ─────────────────────────────────────────────────────────────

export const PROFILE = {
  name: 'Melinda Szegedi',
  tagline: 'Biomedical scientist & founder',
  about: [
    "I'm a biomedical scientist who likes to build things: hydrogels, organ-on-chip models, analysis software and companies.",
    "I'm studying for an MSc in Biomedical Sciences (Cell Biology & Advanced Microscopy) at the University of Amsterdam, after a BSc at Maastricht University. Hungarian, living in the Netherlands since 2021.",
    'Where I am heading: a physician-scientist-entrepreneur, working where medicine, research and company-building meet.',
  ],
  interests: ['Mechanobiology', 'Hydrogel engineering', 'Organ-on-chip', 'iPSC models', 'Confocal microscopy', 'Python'],
  languages: 'Hungarian (native) · English (C1) · German (B1) · Dutch (learning)',
  // Add more links here, e.g. { label: 'LinkedIn', url: 'https://…' } or { label: 'Email', url: 'mailto:…', text: 'you@…' }
  links: [
    { label: 'Official portfolio', url: 'https://melindaszegedi.github.io/portfolio.html' },
    { label: 'GitHub', url: 'https://github.com/melindaszegedi' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/melinda-szegedi/' },
    { label: 'Contact', url: 'https://melindaszegedi.github.io/contact/' },
  ],
};

// Cell types the player can become. `link` points at a project id below.
export const LINEAGES = {
  neuron: {
    name: 'Neuron', germ: 'Ectoderm', color: '#ff5ce1', markers: ['TUJ1', 'MAP2'],
    cue: 'Noggin, SB431542, retinoic acid',
    fact: 'Blocking BMP and TGF-β at once (dual-SMAD inhibition) is the classic route from iPSC to neural progenitor.',
    link: 'gradient',
  },
  astrocyte: {
    name: 'Astrocyte', germ: 'Ectoderm', color: '#ff8f3d', markers: ['GFAP', 'S100β'],
    cue: 'CNTF, BMP4',
    fact: 'Astrocyte end-feet wrap brain capillaries and help seal the blood–brain barrier.',
    link: 'oxford',
  },
  endothelial: {
    name: 'Brain endothelial cell', germ: 'Mesoderm', color: '#2ff5d0', markers: ['ZO-1', 'CD31', 'GLUT1'],
    cue: 'VEGF-A, retinoic acid, fast swimming (shear stress)',
    fact: 'Fluid shear stress tightens endothelial junctions, which is why swimming fast pushed you here.',
    link: 'oxford',
  },
  cardio: {
    name: 'Cardiomyocyte', germ: 'Mesoderm', color: '#ff3d5a', markers: ['cTnT', 'α-actinin'],
    cue: 'CHIR99021 (Wnt on), then IWP2 (Wnt off)',
    fact: 'Switch Wnt on, then off, and a dish of iPSCs starts to beat on its own about a week later.',
    link: null,
  },
  chondro: {
    name: 'Chondrocyte', germ: 'Mesoderm', color: '#58b8ff', markers: ['COL2', 'ACAN', 'SOX9'],
    cue: 'TGF-β3, clicking your cell (compression)',
    fact: 'Chondrocytes sense load through their pericellular matrix, the subject of my TU Delft thesis.',
    link: 'tudelft',
  },
  hsc: {
    name: 'Hematopoietic stem cell', germ: 'Mesoderm', color: '#ffe14f', markers: ['CD34', 'CD90'],
    cue: 'SCF, BMP4, VEGF-A',
    fact: 'Making transplantable blood stem cells from iPSCs is still one of the hardest problems in the field. Poiesy predicts how real transplants go.',
    link: 'poiesy',
  },
  entero: {
    name: 'Enterocyte', germ: 'Endoderm', color: '#ab8cff', markers: ['Villin', 'CDX2'],
    cue: 'Activin A, R-spondin-1, CHIR99021',
    fact: 'Activin A makes endoderm; Wnt and R-spondin pattern it into gut. My next thesis builds a gut on a chip.',
    link: 'mimetas',
  },
};

// Collectible molecules. `fx` = how much each pickup pushes a lineage (100 commits the cell).
export const MOLECULES = [
  { id: 'noggin', name: 'Noggin', role: 'BMP inhibitor', fx: { neuron: 24 } },
  { id: 'sb', name: 'SB431542', role: 'TGF-β inhibitor', fx: { neuron: 24 } },
  { id: 'ra', name: 'Retinoic acid', role: 'morphogen', fx: { neuron: 14, endothelial: 12 } },
  { id: 'cntf', name: 'CNTF', role: 'gliogenic cytokine', fx: { astrocyte: 28 } },
  { id: 'bmp4', name: 'BMP4', role: 'morphogen', fx: { astrocyte: 16, hsc: 14 } },
  { id: 'vegf', name: 'VEGF-A', role: 'angiogenic factor', fx: { endothelial: 24, hsc: 6 } },
  { id: 'chir', name: 'CHIR99021', role: 'Wnt on', fx: { cardio: 24, entero: 8 } },
  { id: 'iwp2', name: 'IWP2', role: 'Wnt off', fx: { cardio: 26 } },
  { id: 'tgfb3', name: 'TGF-β3', role: 'chondrogenic factor', fx: { chondro: 26 } },
  { id: 'scf', name: 'SCF', role: 'stem cell factor', fx: { hsc: 26 } },
  { id: 'activin', name: 'Activin A', role: 'endoderm inducer', fx: { entero: 26 } },
  { id: 'rspo', name: 'R-spondin-1', role: 'Wnt amplifier', fx: { entero: 22 } },
];

export const ZONES = {
  research: { name: 'Research', color: '#58b8ff', angle: 0 },
  ventures: { name: 'Ventures', color: '#ffe14f', angle: 108 },
  code: { name: 'Code & tools', color: '#2ff5d0', angle: 192 },
  beyond: { name: 'Beyond the bench', color: '#ff5ce1', angle: 264 },
};

// Projects. `links` become buttons on the card. `angle` is degrees clockwise from north on the map; `model` picks the 3D landmark.
export const PROJECTS = [
  {
    id: 'about', zone: 'home', model: 'helix', pos: [21, 9],
    title: "Hi, I'm Melinda", org: 'About me', role: '', when: '',
    summary: '', points: [], tags: [],
  },
  {
    id: 'eth', zone: 'research', angle: -48, model: 'fluidfm',
    title: 'Pulling single cells off a surface', org: 'ETH Zürich', role: "Bachelor's thesis", when: '',
    summary: 'Measured how hard single cells hold on, using FluidFM: a hollow AFM cantilever that grabs a living cell by suction and pulls until it lets go.',
    points: [], tags: ['FluidFM', 'Force spectroscopy', 'Cell adhesion'],
  },
  {
    id: 'semmelweis', zone: 'research', angle: -24, model: 'plate',
    title: 'Hemato-oncology on patient samples', org: 'Semmelweis University, Budapest', role: 'Research', when: '',
    summary: 'Clinical lab research in hemato-oncology, running qPCR assays on patient samples.',
    points: [], tags: ['qPCR', 'Patient samples', 'Hematology'], cell: 'hsc',
  },
  {
    id: 'tudelft', zone: 'research', angle: 0, model: 'hydrogel',
    title: 'A hydrogel that feels like cartilage', org: 'TU Delft · Koenderink lab', role: "Master's thesis", when: '2026',
    summary: 'Tunable HA-furan / PEG-maleimide Diels–Alder hydrogels as models of the chondrocyte pericellular matrix, built to separate how stiffness and viscosity each steer mechanotransduction.',
    points: [
      'Tuned gel stiffness across ~1–10 kPa with four handles: polymer concentration, crosslinker architecture, furan:maleimide ratio and pH.',
      'Showed that a 2-arm crosslinker lets viscosity rise while stiffness holds, a route to tuning the two independently.',
      'Chondrocytes stayed viable with a native-like rounded shape and cortical F-actin; quantified 3D nuclear shape and H3K9me3 chromatin distribution from confocal stacks.',
      'Lab hack the group still uses: cut Pasteur pipette tips as powder funnels, cutting PEG-maleimide waste by ~80%.',
    ],
    tags: ['Hydrogels', 'Rheology', 'Mechanobiology', 'Confocal'], cell: 'chondro',
  },
  {
    id: 'oxford', zone: 'research', angle: 24, model: 'vessel',
    title: 'Blood–brain barrier models', org: 'University of Oxford · DPAG / Kavli Institute for Nanoscience Discovery', role: 'Visiting MSc researcher', when: 'Aug–Dec 2026',
    summary: 'Human in vitro models of the blood–brain barrier, built from endothelial cells, pericytes and astrocytes, with TEER as the read-out of barrier tightness.',
    points: [
      'Trained on tricellular Transwell BBB models, TEER on the CellZScope, and the MIMETAS OrganoPlate with OrganoTEER.',
      'Ran OpenFOAM flow simulations of OrganoPlate channels and designed, in AutoCAD, a lid manifold for per-chip pressure and flow control.',
    ],
    tags: ['Blood–brain barrier', 'Organ-on-chip', 'OpenFOAM', 'TEER'], cell: 'endothelial',
    links: [
      { label: 'Flow field explorer', url: 'https://melindaszegedi.github.io/demos/chip-flow/' },
      { label: 'Chip CFD code', url: 'https://github.com/melindaszegedi/organoplate-chip-cfd' },
      { label: 'Pressure lid code', url: 'https://github.com/melindaszegedi/organoplate-pressure-lid' },
    ],
  },
  {
    id: 'mimetas', zone: 'research', angle: 48, model: 'chip',
    title: 'Gut-on-a-chip for IBD', org: 'MIMETAS · Leiden', role: "Master's thesis", when: 'From Jan 2027',
    summary: 'Next up: building a gut-on-a-chip model on the OrganoPlate to study inflammatory bowel disease.',
    points: [], tags: ['Organ-on-chip', 'Intestine', 'IBD'], cell: 'entero', status: 'Coming up',
  },
  {
    id: 'poiesy', zone: 'ventures', angle: 72, model: 'marrow',
    title: 'Poiesy', org: 'Poiesy B.V.', role: 'Co-founder', when: '',
    summary: 'Machine-learning clinical decision support for bone marrow transplantation: predicting how a transplant will go.',
    points: [
      'Took it through ethical approval and hospital API integration.',
      'Advisory board drawn from Princess Máxima Center and Semmelweis University.',
    ],
    tags: ['Machine learning', 'Hematology', 'Clinical decision support'], cell: 'hsc',
  },
  {
    id: 'gradient', zone: 'ventures', angle: 96, model: 'organoid',
    title: 'Gradient Neuro', org: 'Gradient Neuro', role: 'Co-founder, science & technology', when: '',
    summary: "A brain-organoid chip that grows organoids inside concentration-gradient hydrogels, built for neurodegeneration and Alzheimer's research and designed to support grafts.",
    points: [], tags: ['Brain organoids', 'Gradient hydrogels', 'Neurodegeneration'], cell: 'neuron', status: 'Early stage',
    links: [{ label: 'Website demo', url: 'https://melindaszegedi.github.io/demos/gradient-neuro/' }],
  },
  {
    id: 'efasli', zone: 'ventures', angle: 120, model: 'bandage',
    title: 'e-Fásli', org: 'e-Fásli', role: 'Founder', when: '',
    summary: 'A smart thermobandage: a wearable that delivers controlled warmth where it is needed.',
    points: ['Taken into clinical trials', 'Two patents', '€1.5M raised'],
    tags: ['Medical device', 'Hardware', 'Patents'],
  },
  {
    id: 'hydrobot', zone: 'ventures', angle: 144, model: 'robot',
    title: 'Hydrobot', org: 'Hydrobot', role: 'Founder', when: '',
    summary: 'An autonomous underwater robot for inspection work.',
    points: [], tags: ['Robotics', 'Autonomy', 'Hardware'],
  },
  {
    id: 'rheology', zone: 'code', angle: 168, model: 'rheometer',
    title: 'RheoView', org: 'Rheology analysis GUI · Python', role: 'Author', when: '',
    summary: 'Turns Anton Paar RHEOPLUS exports into publication-ready analysis in a few clicks.',
    points: [
      'Multi-file overlays, tan δ, strain-stiffening onset, rupture strain and stress, mesh-size estimates.',
      'Statistics windows, summary heatmaps, draggable annotations and a publication export dialog.',
      'Carried the rheology of the hydrogel thesis: 12 formulations measured over many days.',
    ],
    tags: ['Python', 'GUI', 'Rheology'],
    links: [{ label: 'Code', url: 'https://github.com/melindaszegedi/rheology-analysis-gui' }],
  },
  {
    id: 'segment', zone: 'code', angle: 192, model: 'zstack',
    title: '3D nucleus & cell segmentation', org: 'Python pipeline', role: 'Author', when: '',
    summary: 'From Fiji confocal exports to matched nucleus and cell-body measurements.',
    points: [
      'Unified nucleus and cell-body segmentation, with HDF5 output and matched-cell CSVs.',
      'QC overlays, edge-nucleus exclusion and distribution histograms.',
      'A manual review tab with keyboard-driven curation.',
    ],
    tags: ['Python', 'Image analysis', 'Confocal'],
    links: [{ label: 'Code', url: 'https://github.com/melindaszegedi/confocal-nucleus-segmentation' }],
  },
  {
    id: 'radar', zone: 'code', angle: 216, model: 'radar',
    title: 'Paper Radar', org: 'Self-updating web app', role: 'Author', when: '',
    summary: 'A literature radar that gathers new papers and preprints on the blood–brain barrier, cerebral small vessel disease and drugs tested in neurodegeneration, with day, week and month views.',
    points: ['Updates itself with GitHub Actions and is served from GitHub Pages.', 'Supabase sign-in for personal preferences.'],
    tags: ['GitHub Actions', 'GitHub Pages', 'Supabase'],
    links: [
      { label: 'Live site', url: 'https://melindaszegedi.github.io/Salman-lab-paper-radar/' },
      { label: 'Code', url: 'https://github.com/melindaszegedi/Salman-lab-paper-radar' },
    ],
  },
  {
    id: 'awards', zone: 'beyond', angle: 240, model: 'crystal',
    title: 'Recognition', org: '', role: '', when: '',
    summary: 'Two honours for the work so far.',
    points: ['Forbes 30 Under 30 Hungary', 'Intel ISEF finalist'],
    tags: [],
  },
  {
    id: 'making', zone: 'beyond', angle: 264, model: 'book',
    title: 'Writing & making', org: 'Off the clock', role: '', when: '',
    summary: 'I write novels in Hungarian, model in Blender with Python (most recently a fully rigged character with facial shape keys), and build small games like this one.',
    points: [], tags: ['Fiction', 'Blender', 'Python', 'Three.js'],
    links: [{ label: 'Code of this game', url: 'https://github.com/melindaszegedi/organoid-portfolio' }],
  },
  {
    id: 'contact', zone: 'beyond', angle: 288, model: 'golgi',
    title: 'Say hello', org: 'Secretory pathway', role: '', when: '',
    summary: 'Cells talk by packing messages into vesicles. Send me one: I am always up for talking about organoids, organ-on-chip, mechanobiology or starting something new.',
    points: [], tags: [], contact: true,
  },
];
