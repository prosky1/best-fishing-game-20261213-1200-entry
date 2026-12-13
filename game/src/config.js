export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const DAY_SECONDS = 100;
export const DAYS = 3;
export const QUOTAS = [120, 220, 340];

export const BANDS = [
  { id: 0, name: 'SUNLIT', top: 190, bottom: 360, water: '#2b6f9f', water2: '#1f5a82' },
  { id: 1, name: 'REEDS', top: 360, bottom: 540, water: '#1f4e72', water2: '#163a55' },
  { id: 2, name: 'DEEP LEDGE', top: 540, bottom: 720, water: '#0f2a44', water2: '#071828' },
];

export const DOCK = { y: 78, height: 24, left: 80, right: 1200 };
export const ROD = { length: 90 };

export const BAITS = [
  { id: 0, name: 'Worm', color: '#c97b4b' },
  { id: 1, name: 'Spinner', color: '#cfd8dc' },
  { id: 2, name: 'Glow grub', color: '#7cffb2' },
  { id: 3, name: 'Bread', color: '#f2d39a' },
];

export const TEMPERAMENTS = {
  runner: { staminaDrain: 1.0, runEvery: 1.2, tensionGain: 1.1 },
  diver: { staminaDrain: 0.85, runEvery: 1.6, tensionGain: 1.25 },
  stubborn: { staminaDrain: 0.7, runEvery: 2.0, tensionGain: 0.9 },
  gentle: { staminaDrain: 1.2, runEvery: 2.4, tensionGain: 0.8 },
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'slack-ledger.best';

export const PALETTE = {
  skyTop: '#2a1b3d',
  skyBot: '#f28c5a',
  sun: '#ffd27f',
  dock: '#5a3a22',
  dockLight: '#7a5230',
  fisher: '#e8d6b8',
  hat: '#3a2a1a',
  line: '#e8e8e8',
  tensionGreen: '#4caf50',
  tensionYellow: '#ffcc33',
  tensionRed: '#ff4444',
  panel: 'rgba(20,16,30,0.85)',
  paper: '#f3ead6',
  paperInk: '#2a1f14',
  accent: '#f2c94c',
};