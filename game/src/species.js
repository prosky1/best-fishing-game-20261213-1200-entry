import { BANDS } from './config.js';

export const SPECIES = [
  // SUNLIT
  { id: 'sun_minnow', name: 'Sun Minnow', band: 0, value: 8, wMin: 0.2, wMax: 0.6, temp: 'gentle', bait: 0, color: '#ffd27f', shape: 'small' },
  { id: 'reed_perch', name: 'Reed Perch', band: 0, value: 12, wMin: 0.5, wMax: 1.4, temp: 'stubborn', bait: 1, color: '#7cffb2', shape: 'mid' },
  { id: 'bluegill', name: 'Bluegill', band: 0, value: 10, wMin: 0.3, wMax: 0.9, temp: 'gentle', bait: 3, color: '#6ec6ff', shape: 'round' },
  { id: 'skitter', name: 'Skitter', band: 0, value: 15, wMin: 0.4, wMax: 1.0, temp: 'runner', bait: 2, color: '#ff8a65', shape: 'long' },
  // REEDS
  { id: 'reed_eel', name: 'Reed Eel', band: 1, value: 22, wMin: 1.0, wMax: 2.6, temp: 'runner', bait: 2, color: '#b39ddb', shape: 'eel' },
  { id: 'marsh_carp', name: 'Marsh Carp', band: 1, value: 18, wMin: 1.2, wMax: 3.0, temp: 'stubborn', bait: 3, color: '#a1887f', shape: 'fat' },
  { id: 'lily_bass', name: 'Lily Bass', band: 1, value: 25, wMin: 0.8, wMax: 2.0, temp: 'diver', bait: 1, color: '#66bb6a', shape: 'bass' },
  { id: 'shadow_fry', name: 'Shadow Fry', band: 1, value: 14, wMin: 0.2, wMax: 0.7, temp: 'gentle', bait: 0, color: '#90a4ae', shape: 'tiny' },
  // DEEP
  { id: 'ledge_cat', name: 'Ledge Cat', band: 2, value: 40, wMin: 2.0, wMax: 5.0, temp: 'stubborn', bait: 0, color: '#ffca28', shape: 'cat' },
  { id: 'abyss_eye', name: 'Abyss Eye', band: 2, value: 55, wMin: 1.5, wMax: 4.0, temp: 'diver', bait: 2, color: '#7c4dff', shape: 'eye' },
  { id: 'stonefish', name: 'Stonefish', band: 2, value: 35, wMin: 2.5, wMax: 6.0, temp: 'runner', bait: 1, color: '#607d8b', shape: 'stone' },
  { id: 'old_lunker', name: 'Old Lunker', band: 2, value: 70, wMin: 4.0, wMax: 9.0, temp: 'stubborn', bait: 3, color: '#ff5252', shape: 'lunker' },
];

export function speciesInBand(band) {
  return SPECIES.filter((s) => s.band === band);
}

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

export function bandOf(y) {
  for (const b of BANDS) if (y >= b.top && y < b.bottom) return b.id;
  if (y < BANDS[0].top) return 0;
  return BANDS.length - 1;
}