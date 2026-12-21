export const INCANTATION_META = {
  name: 'IncantationUI',
  version: '0.3.0',
  license: 'MIT',
  repository: 'https://github.com/onsigil/incantation-ui',
  packageName: '@onsigil/incantation-ui',
} as const;

export const CHART_SERIES_COLORS = [
  '#146AFF',
  '#8B3DFF',
  '#546E52',
  '#0F1E3F',
  '#8B8574',
  '#0A0A0A',
] as const;

export const COLORS = {
  void: '#000000',
  ink: '#0A0A0A',
  body: '#181A1B',
  secondary: '#4C514C',
  muted: '#6B706B',
  faint: '#8C918C',
  hairline: '#E7E9E6',
  ruleStrong: '#DCDEDB',
  paper: '#F3F5F2',
  ditherMatte: '#F4F6F3',
  white: '#FFFFFF',
  labsBlue: '#146AFF',
  cloudPurple: '#8B3DFF',
  runtimeStone: '#D6D1C2',
  sovereigntySage: '#9BB698',
  deepNavy: '#0F1E3F',
  statusGreen: '#22C55E',
} as const;

export type PillarId = 'labs' | 'cloud' | 'runtime' | 'sovereignty';

export interface PillarTheme {
  id: PillarId;
  name: string;
  kicker: string;
  hex: string;
  rgb: string;
  cssVar: string;
  ink: string;
  tone: 'light' | 'dark';
  softBg: string;
  borderTint: string;
}

export const PILLAR_THEMES: Record<PillarId, PillarTheme> = {
  labs: {
    id: 'labs',
    name: 'Labs',
    kicker: 'SIGIL LABS',
    hex: '#146AFF',
    rgb: '20, 106, 255',
    cssVar: '--sigil-blue',
    ink: '#FFFFFF',
    tone: 'light',
    softBg: '#EEF4FF',
    borderTint: '#BFD6FF',
  },
  cloud: {
    id: 'cloud',
    name: 'Cloud',
    kicker: 'SIGIL CLOUD',
    hex: '#8B3DFF',
    rgb: '139, 61, 255',
    cssVar: '--sigil-purple',
    ink: '#FFFFFF',
    tone: 'light',
    softBg: '#F4EEFF',
    borderTint: '#D8BFFF',
  },
  runtime: {
    id: 'runtime',
    name: 'Runtime',
    kicker: 'SIGIL RUNTIME',
    hex: '#D6D1C2',
    rgb: '214, 209, 194',
    cssVar: '--sigil-stone',
    ink: '#111210',
    tone: 'dark',
    softBg: '#F5F3EE',
    borderTint: '#DDD8C9',
  },
  sovereignty: {
    id: 'sovereignty',
    name: 'Sovereignty',
    kicker: 'SOVEREIGNTY',
    hex: '#9BB698',
    rgb: '155, 182, 152',
    cssVar: '--sigil-sage',
    ink: '#0E110E',
    tone: 'dark',
    softBg: '#F0F4EF',
    borderTint: '#C8DAC6',
  },
};

export interface SwatchEntry {
  name: string;
  hex: string;
  rgb: string;
  cssVar?: string;
  darkText: boolean;
  core?: boolean;
  role?: string;
}

export interface BrandColorFamily {
  id: string;
  label: string;
  role: string;
  swatches: SwatchEntry[];
}

export const BRAND_COLOR_SCALES: BrandColorFamily[] = [
  {
    id: 'blue',
    label: 'Labs Blue',
    role: 'Primary action markers, Labs research, active paths',
    swatches: [
      { name: 'Blue 50', hex: '#EEF4FF', rgb: '238, 244, 255', darkText: true },
      { name: 'Blue 200', hex: '#B9D3FF', rgb: '185, 211, 255', darkText: true },
      { name: 'Labs Blue', hex: '#146AFF', rgb: '20, 106, 255', cssVar: '--sigil-blue', darkText: false, core: true },
      { name: 'Blue 800', hex: '#0B46B5', rgb: '11, 70, 181', darkText: false },
      { name: 'Blue 950', hex: '#081F4D', rgb: '8, 31, 77', darkText: false },
    ],
  },
  {
    id: 'violet',
    label: 'Cloud Violet',
    role: 'Elastic serving, Cloud endpoints, secondary diagrams',
    swatches: [
      { name: 'Violet 50', hex: '#F5F0FF', rgb: '245, 240, 255', darkText: true },
      { name: 'Violet 200', hex: '#D8BFFF', rgb: '216, 191, 255', darkText: true },
      { name: 'Cloud Violet', hex: '#8B3DFF', rgb: '139, 61, 255', cssVar: '--sigil-purple', darkText: false, core: true },
      { name: 'Violet 800', hex: '#5E1FC4', rgb: '94, 31, 196', darkText: false },
      { name: 'Violet 950', hex: '#280C57', rgb: '40, 12, 87', darkText: false },
    ],
  },
  {
    id: 'stone',
    label: 'Warm Stone',
    role: 'Local-first runtime surfaces, editorial grounds',
    swatches: [
      { name: 'Stone 50', hex: '#F8F7F3', rgb: '248, 247, 243', darkText: true },
      { name: 'Stone 200', hex: '#EAE7DD', rgb: '234, 231, 221', darkText: true },
      { name: 'Warm Stone', hex: '#D6D1C2', rgb: '214, 209, 194', cssVar: '--sigil-stone', darkText: true, core: true },
      { name: 'Stone 700', hex: '#8B8574', rgb: '139, 133, 116', darkText: false },
      { name: 'Stone 950', hex: '#2E2B24', rgb: '46, 43, 36', darkText: false },
    ],
  },
  {
    id: 'sage',
    label: 'Muted Sage',
    role: 'Sovereignty, privacy boundaries, zero-telemetry states',
    swatches: [
      { name: 'Sage 50', hex: '#F2F6F1', rgb: '242, 246, 241', darkText: true },
      { name: 'Sage 200', hex: '#CFE0CD', rgb: '207, 224, 205', darkText: true },
      { name: 'Muted Sage', hex: '#9BB698', rgb: '155, 182, 152', cssVar: '--sigil-sage', darkText: true, core: true },
      { name: 'Sage 700', hex: '#546E52', rgb: '84, 110, 82', darkText: false },
      { name: 'Sage 950', hex: '#1F2B1E', rgb: '31, 43, 30', darkText: false },
    ],
  },
  {
    id: 'navy',
    label: 'Deep Navy',
    role: 'Portability, technical depth, inverted architectural panels',
    swatches: [
      { name: 'Navy 50', hex: '#ECEFF5', rgb: '236, 239, 245', darkText: true },
      { name: 'Navy 200', hex: '#B9C4D9', rgb: '185, 196, 217', darkText: true },
      { name: 'Deep Navy', hex: '#0F1E3F', rgb: '15, 30, 63', cssVar: '--sigil-navy', darkText: false, core: true },
      { name: 'Navy 800', hex: '#0A152E', rgb: '10, 21, 46', darkText: false },
      { name: 'Navy 950', hex: '#050B1A', rgb: '5, 11, 26', darkText: false },
    ],
  },
];

export const NEUTRAL_SWATCHES: SwatchEntry[] = [
  { name: 'Void', hex: '#000000', rgb: '0, 0, 0', cssVar: '--sigil-void', darkText: false, role: 'Footer canvas & logo' },
  { name: 'Ink', hex: '#0A0A0A', rgb: '10, 10, 10', cssVar: '--sigil-ink', darkText: false, role: 'Headlines & primary buttons' },
  { name: 'Body', hex: '#181A1B', rgb: '24, 26, 27', cssVar: '--sigil-body', darkText: false, role: 'Primary reading text' },
  { name: 'Secondary', hex: '#4C514C', rgb: '76, 81, 76', cssVar: '--sigil-secondary', darkText: false, role: 'Supporting descriptions' },
  { name: 'Muted', hex: '#6B706B', rgb: '107, 112, 107', cssVar: '--sigil-muted', darkText: false, role: 'Mono metadata & labels' },
  { name: 'Hairline', hex: '#E7E9E6', rgb: '231, 233, 230', cssVar: '--sigil-hairline', darkText: true, role: 'Structural 1px dividers' },
  { name: 'Paper', hex: '#F3F5F2', rgb: '243, 245, 242', cssVar: '--sigil-paper', darkText: true, role: 'Inset panels & cards' },
  { name: 'White', hex: '#FFFFFF', rgb: '255, 255, 255', cssVar: '--sigil-white', darkText: true, role: 'Primary field' },
];

export const TYPOGRAPHY = {
  sans: {
    family: 'Rune Grotesk',
    role: 'Primary Typeface',
    weights: [400, 500, 600],
    usage: 'Display headlines, section headings, editorial prose, UI labels, and numerals.',
    license: 'SIL Open Font License 1.1',
  },
  mono: {
    family: 'Rune Mono',
    role: 'Supporting Typeface',
    weights: [400, 500],
    usage: 'Kickers, metadata, file names, specs, configuration, and code blocks.',
    license: 'SIL Open Font License 1.1',
  },
} as const;

export const SPACING = {
  maxContentWidth: '1380px',
  containerPadding: 'px-5 sm:px-8 lg:px-10',
  radius: '0px',
  hairline: '1px solid #E7E9E6',
  sectionPadSm: 'py-10 sm:py-14',
  sectionPadMd: 'py-14 sm:py-20 lg:py-24',
  sectionPadLg: 'py-16 sm:py-24 lg:py-28',
} as const;

export const MOTION = {
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
  buttonMs: 240,
  panelMs: 240,
  carouselMs: 500,
} as const;
