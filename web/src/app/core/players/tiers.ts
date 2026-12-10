const PER_TIERS: readonly [number, string][] = [
  [35, 'All-time great season'],
  [30, 'Runaway MVP candidate'],
  [27.5, 'Strong MVP candidate'],
  [25, 'Weak MVP candidate'],
  [22.5, 'Definite All-Star'],
  [20, 'Borderline All-Star'],
  [18, 'Second offensive option'],
  [16.5, 'Third offensive option'],
  [15, 'Slightly above average'],
  [13, 'Rotation player'],
  [11, 'Non-rotation player'],
  [9, 'Fringe roster player'],
];
const BPM_TIERS: readonly [number, string][] = [
  [10, 'All-time season'],
  [8, 'MVP season'],
  [6, 'All-NBA season'],
  [4, 'All-Star consideration'],
  [2, 'Good starter'],
  [0, 'Decent starter or 6th man'],
  [-2, 'Bench player'],
];

export function tierOf(value: number, tiers: readonly [number, string][], below: string): string {
  // TODO: find the first [minimum, label] pair where value >= minimum and return its label.
  // If none matches, return `below`.
  // Hint: tiers.find(([minimum]) => ...)?.[1] ?? below

  return tiers.find(([minimum]) => value >= minimum)?.[1] ?? below;
}
export function perTier(per: number): string {
  return tierOf(per, PER_TIERS, 'Below NBA level');
}

export function bpmTier(bpm: number): string {
  return tierOf(bpm, BPM_TIERS, 'End of bench');
}
