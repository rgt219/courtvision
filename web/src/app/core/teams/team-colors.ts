export interface TeamColors {
  primary: string;
  secondary: string;
}

const COLORS: Record<string, TeamColors> = {
  ATL: { primary: '#E03A3E', secondary: '#C1D32F' },
  BOS: { primary: '#008348', secondary: '#BA9653' },
  BKN: { primary: '#E5E5E5', secondary: '#777D84' },
  CHA: { primary: '#00788C', secondary: '#5D4FBF' },
  CHI: { primary: '#CE1141', secondary: '#8A8D8F' },
  CLE: { primary: '#A0204F', secondary: '#FDBB30' },
  DAL: { primary: '#0064B1', secondary: '#B8C4CA' },
  DEN: { primary: '#FEC524', secondary: '#1D428A' },
  DET: { primary: '#C8102E', secondary: '#1D42BA' },
  GSW: { primary: '#FFC72C', secondary: '#1D428A' },
  HOU: { primary: '#CE1141', secondary: '#C4CED4' },
  IND: { primary: '#FDBB30', secondary: '#1B4E8F' },
  LAC: { primary: '#C8102E', secondary: '#1D428A' },
  LAL: { primary: '#FDB927', secondary: '#7A3FB8' },
  MEM: { primary: '#5D76A9', secondary: '#F5B112' },
  MIA: { primary: '#C8102E', secondary: '#F9A01B' },
  MIL: { primary: '#2E8B57', secondary: '#EEE1C6' },
  MIN: { primary: '#78BE20', secondary: '#236192' },
  NOP: { primary: '#C8102E', secondary: '#85714D' },
  NYK: { primary: '#F58426', secondary: '#006BB6' },
  OKC: { primary: '#007AC1', secondary: '#EF3B24' },
  ORL: { primary: '#0077C0', secondary: '#C4CED4' },
  PHI: { primary: '#ED174C', secondary: '#006BB6' },
  PHX: { primary: '#E56020', secondary: '#6B57C2' },
  POR: { primary: '#E03A3E', secondary: '#B6BFBF' },
  SAC: { primary: '#8A55C2', secondary: '#63727A' },
  SAS: { primary: '#C4CED4', secondary: '#8A8D8F' },
  TOR: { primary: '#CE1141', secondary: '#A1A1A4' },
  UTA: { primary: '#F9A01B', secondary: '#3E6BB5' },
  WAS: { primary: '#E31837', secondary: '#2B5BA8' },
};

const FALLBACK: TeamColors = { primary: '#FF7A1A', secondary: '#4FD1C5' };

export function teamColors(abbreviation: string): TeamColors {
  return COLORS[abbreviation] ?? FALLBACK;
}

export function readableTextOn(hex: string): '#06080e' | '#ffffff' {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  return contrastWithBlack >= contrastWithWhite ? '#06080e' : '#ffffff';
}
