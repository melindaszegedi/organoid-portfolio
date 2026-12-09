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
    source: 'Chambers et al., 2009',
    link: 'gradient',
  },
  astrocyte: {
    name: 'Astrocyte', germ: 'Ectoderm', color: '#ff8f3d', markers: ['GFAP', 'S100β'],
    cue: 'CNTF, BMP4',
    fact: 'Astrocyte end-feet wrap brain capillaries and help seal the blood–brain barrier.',
    source: 'Bonni et al., 1997; Krencik et al., 2011',
    link: 'oxford',
  },
  endothelial: {
    name: 'Brain endothelial cell', germ: 'Mesoderm', color: '#2ff5d0', markers: ['ZO-1', 'CD31', 'GLUT1'],
    cue: 'VEGF-A, retinoic acid, fast swimming (shear stress)',
    fact: 'Fluid shear stress tightens endothelial junctions, which is why swimming fast pushed you here.',
    source: 'Lippmann et al., 2012; Cucullo et al., 2011',
    link: 'oxford',
  },
  cardio: {
    name: 'Cardiomyocyte', germ: 'Mesoderm', color: '#ff3d5a', markers: ['cTnT', 'α-actinin'],
    cue: 'CHIR99021 (Wnt on), then IWP2 (Wnt off)',
    fact: 'Switch Wnt on (CHIR99021), then off (IWP2), and a dish of iPSCs turns into beating heart cells.',
    source: 'Lian et al., 2012',
    link: null,
  },
  chondro: {
    name: 'Chondrocyte', germ: 'Mesoderm', color: '#58b8ff', markers: ['COL2', 'ACAN', 'SOX9'],
    cue: 'TGF-β3, clicking your cell (compression)',
    fact: 'Chondrocytes sense load through their pericellular matrix, the subject of my TU Delft thesis.',
    source: 'Mackay et al., 1998; Miyanishi et al., 2006',
    link: 'tudelft',
  },
  hsc: {
    name: 'Hematopoietic stem cell', germ: 'Mesoderm', color: '#ffe14f', markers: ['CD34', 'CD90'],
    cue: 'SCF, BMP4, VEGF-A',
    fact: 'Making transplantable blood stem cells from iPSCs is still one of the hardest problems in the field. Poiesy predicts how real transplants go.',
    source: 'Chadwick et al., 2003; Sugimura et al., 2017',
    link: 'poiesy',
  },
  entero: {
    name: 'Enterocyte', germ: 'Endoderm', color: '#ab8cff', markers: ['Villin', 'CDX2'],
    cue: 'Activin A, R-spondin-1, CHIR99021',
    fact: 'Activin A makes endoderm; Wnt and FGF pattern it into gut, and R-spondin keeps intestinal stem cells growing. My next thesis builds a gut on a chip.',
    source: 'D\'Amour et al., 2005; Spence et al., 2011',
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

// ─────────────────────────────────────────────────────────────
//  Scientific background: the published papers behind every molecule and cue.
// ─────────────────────────────────────────────────────────────
export const REFERENCES = {
  takahashi2006: { authors: 'Takahashi K, Yamanaka S', year: 2006, title: 'Induction of pluripotent stem cells from mouse embryonic and adult fibroblast cultures by defined factors', journal: 'Cell 126(4):663–676', doi: '10.1016/j.cell.2006.07.024' },
  takahashi2007: { authors: 'Takahashi K et al.', year: 2007, title: 'Induction of pluripotent stem cells from adult human fibroblasts by defined factors', journal: 'Cell 131(5):861–872', doi: '10.1016/j.cell.2007.11.019' },
  chambers2009: { authors: 'Chambers SM et al.', year: 2009, title: 'Highly efficient neural conversion of human ES and iPS cells by dual inhibition of SMAD signaling', journal: 'Nature Biotechnology 27(3):275–280', doi: '10.1038/nbt.1529' },
  wichterle2002: { authors: 'Wichterle H et al.', year: 2002, title: 'Directed differentiation of embryonic stem cells into motor neurons', journal: 'Cell 110:385–397', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Wichterle+2002+Directed+differentiation+of+embryonic+stem+cells+into+motor+neurons' },
  bonni1997: { authors: 'Bonni A et al.', year: 1997, title: 'Regulation of gliogenesis in the central nervous system by the JAK-STAT signaling pathway', journal: 'Science 278(5337):477–483', url: 'https://pubmed.ncbi.nlm.nih.gov/9334309/' },
  gross1996: { authors: 'Gross RE et al.', year: 1996, title: 'Bone morphogenetic proteins promote astroglial lineage commitment by mammalian subventricular zone progenitor cells', journal: 'Neuron 17(4):595–606', doi: '10.1016/S0896-6273(00)80193-2' },
  krencik2011: { authors: 'Krencik R et al.', year: 2011, title: 'Specification of transplantable astroglial subtypes from human pluripotent stem cells', journal: 'Nature Biotechnology 29(6):528–534', doi: '10.1038/nbt.1877' },
  lippmann2012: { authors: 'Lippmann ES et al.', year: 2012, title: 'Human blood-brain barrier endothelial cells derived from pluripotent stem cells', journal: 'Nature Biotechnology 30(8):783–791', doi: '10.1038/nbt.2247' },
  lippmann2014: { authors: 'Lippmann ES et al.', year: 2014, title: 'A retinoic acid-enhanced, multicellular human blood-brain barrier model derived from stem cell sources', journal: 'Scientific Reports 4:4160', doi: '10.1038/srep04160' },
  patsch2015: { authors: 'Patsch C et al.', year: 2015, title: 'Generation of vascular endothelial and smooth muscle cells from human pluripotent stem cells', journal: 'Nature Cell Biology 17(8):994–1003', doi: '10.1038/ncb3205' },
  cucullo2011: { authors: 'Cucullo L et al.', year: 2011, title: 'The role of shear stress in blood-brain barrier endothelial physiology', journal: 'BMC Neuroscience 12:40', doi: '10.1186/1471-2202-12-40' },
  lian2012: { authors: 'Lian X et al.', year: 2012, title: 'Robust cardiomyocyte differentiation from human pluripotent stem cells via temporal modulation of canonical Wnt signaling', journal: 'PNAS 109(27):E1848–E1857', doi: '10.1073/pnas.1200250109' },
  mackay1998: { authors: 'Mackay AM et al.', year: 1998, title: 'Chondrogenic differentiation of cultured human mesenchymal stem cells from marrow', journal: 'Tissue Engineering 4(4):415–428', doi: '10.1089/ten.1998.4.415' },
  oldershaw2010: { authors: 'Oldershaw RA et al.', year: 2010, title: 'Directed differentiation of human embryonic stem cells toward chondrocytes', journal: 'Nature Biotechnology 28:1187–1194', doi: '10.1038/nbt.1683' },
  miyanishi2006: { authors: 'Miyanishi K et al.', year: 2006, title: 'Effects of hydrostatic pressure and transforming growth factor-β3 on adult human mesenchymal stem cell chondrogenesis in vitro', journal: 'Tissue Engineering 12(6):1419–1428', doi: '10.1089/ten.2006.12.1419' },
  dupont2011: { authors: 'Dupont S et al.', year: 2011, title: 'Role of YAP/TAZ in mechanotransduction', journal: 'Nature 474(7350):179–183', doi: '10.1038/nature10137' },
  guilak2006: { authors: 'Guilak F et al.', year: 2006, title: 'The pericellular matrix as a transducer of biomechanical and biochemical signals in articular cartilage', journal: 'Annals of the New York Academy of Sciences 1068', doi: '10.1196/annals.1346.011' },
  chadwick2003: { authors: 'Chadwick K et al.', year: 2003, title: 'Cytokines and BMP-4 promote hematopoietic differentiation of human embryonic stem cells', journal: 'Blood 102(3):906–915', doi: '10.1182/blood-2003-03-0832' },
  sugimura2017: { authors: 'Sugimura R et al.', year: 2017, title: 'Haematopoietic stem and progenitor cells from human pluripotent stem cells', journal: 'Nature 545(7655):432–438', doi: '10.1038/nature22370' },
  damour2005: { authors: "D'Amour KA et al.", year: 2005, title: 'Efficient differentiation of human embryonic stem cells to definitive endoderm', journal: 'Nature Biotechnology 23(12):1534–1541', doi: '10.1038/nbt1163' },
  spence2011: { authors: 'Spence JR et al.', year: 2011, title: 'Directed differentiation of human pluripotent stem cells into intestinal tissue in vitro', journal: 'Nature 470(7332):105–109', doi: '10.1038/nature09691' },
  sato2009: { authors: 'Sato T et al.', year: 2009, title: 'Single Lgr5 stem cells build crypt-villus structures in vitro without a mesenchymal niche', journal: 'Nature 459(7244):262–265', doi: '10.1038/nature07935' },
};

// One section per fate (plus reprogramming): what the game uses, why, and the papers.
export const SCIENCE = [
  { key: 'ipsc', name: 'Back to pluripotent (reprogramming)', color: '#ff4fb8',
    inGame: 'OCT4 · SOX2 · KLF4 · c-MYC, the “Back to pluripotent stem cell” button',
    why: 'Four transcription factors are enough to reprogram fibroblasts into induced pluripotent stem cells, first in mouse cells and a year later in adult human cells.',
    refs: ['takahashi2006', 'takahashi2007'] },
  { key: 'neuron', inGame: 'Noggin, SB431542, retinoic acid',
    why: 'Blocking BMP with Noggin and TGF-β/Activin with SB431542 at the same time (dual-SMAD inhibition) converts most pluripotent cells into neural cells. Retinoic acid then patterns neural progenitors further, for example toward spinal motor neurons.',
    refs: ['chambers2009', 'wichterle2002'] },
  { key: 'astrocyte', inGame: 'CNTF, BMP4',
    why: 'CNTF pushes cortical precursors toward astrocytes through JAK-STAT signalling, BMPs promote astroglial lineage commitment, and neural progenitors made from human pluripotent stem cells can be matured into astrocyte subtypes.',
    refs: ['bonni1997', 'gross1996', 'krencik2011'] },
  { key: 'endothelial', inGame: 'VEGF-A, retinoic acid, and sprinting (fluid shear stress)',
    why: 'Pluripotent stem cells can be turned into brain endothelial cells with real barrier properties, and retinoic acid strengthens their tight junctions. VEGF-A drives endothelial fate from mesoderm. Laminar shear stress tightens the barrier, which is why swimming fast counts.',
    refs: ['lippmann2012', 'lippmann2014', 'patsch2015', 'cucullo2011'] },
  { key: 'cardio', inGame: 'CHIR99021 (Wnt on), then IWP2 (Wnt off)',
    why: 'Activating Wnt with the GSK3 inhibitor CHIR99021 and then blocking Wnt production with IWP2 is enough to make cardiomyocytes efficiently, in defined, growth-factor-free conditions (the “GiWi” protocol).',
    refs: ['lian2012'] },
  { key: 'chondro', inGame: 'TGF-β3, and clicking your cell (compression)',
    why: 'TGF-β3 induces chondrogenesis in mesenchymal stem cell pellets, and pluripotent cells can be guided to chondrocytes step by step. Cyclic hydrostatic pressure adds to the TGF-β3 effect, YAP/TAZ carry mechanical cues to the nucleus, and the pericellular matrix shapes what the chondrocyte feels, which is why poking your cell counts.',
    refs: ['mackay1998', 'oldershaw2010', 'miyanishi2006', 'dupont2011', 'guilak2006'] },
  { key: 'hsc', inGame: 'SCF, BMP4, and a little VEGF-A',
    why: 'Cytokines including SCF, together with BMP-4, promote blood formation from human pluripotent stem cells. Truly engraftable blood stem cells, however, needed extra transcription factors on top of morphogens, made via haemogenic (blood-forming) endothelium; that endothelial step is why VEGF-A also nudges this fate in the game.',
    refs: ['chadwick2003', 'sugimura2017'] },
  { key: 'entero', inGame: 'Activin A, R-spondin-1, and a little CHIR99021',
    why: 'Activin A turns pluripotent cells into definitive endoderm. Wnt and FGF signalling then pattern it into hindgut that grows into intestinal organoids, and R-spondin-1 keeps Lgr5 intestinal stem cells growing in culture. In the game CHIR99021 stands in for Wnt activation (Spence et al. used WNT3A).',
    refs: ['damour2005', 'spence2011', 'sato2009'] },
];
