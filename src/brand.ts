// Jedno mesto za ceo vizuelni identitet kanala. Promeni ime/boje ovde.
export const BRAND = {name: 'PROOF MODE'};
export const C = {
  bg: '#0F1216', panel: '#161B22', panel2: '#1C222B', line: '#2A323D',
  paper: '#F2ECE0', paperInk: '#15181D', paperMuted: '#7A7264',
  white: '#F5F7FA', muted: '#8B95A5',
  orange: '#FF6A3D', teal: '#2FD3B5', amber: '#FFB627', red: '#FF4D5E', blue: '#4C8DFF',
  marker: '#FFD36B',
};
export const F = {
  head: '"Space Grotesk", sans-serif',
  mono: '"IBM Plex Mono", monospace',
  serif: '"Source Serif 4", serif',
};
export const KIND: Record<string, {c: string; label: string}> = {
  verified: {c: C.teal, label: 'VERIFIED'},
  reported: {c: C.amber, label: 'REPORTED'},
  unproven: {c: C.red, label: 'UNPROVEN'},
};
export const colorOf = (c?: string) => (c && (C as any)[c]) || c || C.teal;
