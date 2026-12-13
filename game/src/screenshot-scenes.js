import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_SHOP, SCREEN_RESULTS } from './render-hud.js';
import { SPECIES } from './species.js';
import { createFight } from './fight.js';
import { recordCatch } from './ledger.js';
import { createLake, spawnFish } from './lake.js';

export function stageShot(name, G) {
  const rng = G.rng;
  if (name === 'howto') {
    G.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'shop') {
    G.screen = SCREEN_SHOP;
    G.day = 2;
    G.coins = 320;
    G.todayValue = 0;
    G.timeLeft = 100;
    // populate ledger day1 consistent with coins
    G.ledger.dayTotals[0] = 320;
    G.ledger.discovered = new Set(['sun_minnow','reed_perch','bluegill','skitter','reed_eel','marsh_carp']);
    G.ledger.bestWeight = { sun_minnow: 0.4, reed_perch: 1.1, bluegill: 0.7 };
    G.ledger.catches = [
      { species: 'old_lunker', weight: 6.2, value: 95, day: 1, perfect: true },
      { species: 'abyss_eye', weight: 3.1, value: 62, day: 1, perfect: false },
      { species: 'lily_bass', weight: 1.4, value: 25, day: 1, perfect: true },
    ];
    G.upgrades.owned.add('stronger_line');
    G.upgrades.strongerLine = true;
    G.upgrades.owned.add('coffee');
    G.upgrades.coffee = true;
    // lake fish
    for (let i = 0; i < 4; i++) spawnFish(G.lake, 0, rng);
    for (let i = 0; i < 4; i++) spawnFish(G.lake, 1, rng);
    for (let i = 0; i < 3; i++) spawnFish(G.lake, 2, rng);
    return { screen: SCREEN_SHOP, best: 0 };
  }
  if (name === 'end') {
    G.screen = SCREEN_RESULTS;
    G.day = 3;
    G.catches = 11;
    G.totalValue = 784;
    G.todayValue = 284;
    G.perfects = 3;
    G.ledger.discovered = new Set(SPECIES.map((s) => s.id));
    G.ledger.dayTotals[2] = 284;
    G.grade = 'A';
    return { screen: SCREEN_RESULTS, best: 0 };
  }
  // cover (default): mid-fight
  G.screen = SCREEN_PLAY;
  G.day = 1;
  G.timeLeft = 58;
  G.catches = 4;
  G.todayValue = 126;
  G.coins = 126;
  // ledger recent catches
  G.ledger.discovered = new Set(['sun_minnow','reed_perch','bluegill','skitter','reed_eel']);
  G.ledger.catches = [
    { species: 'reed_eel', weight: 2.1, value: 28, day: 1, perfect: false },
    { species: 'skitter', weight: 0.7, value: 15, day: 1, perfect: true },
    { species: 'bluegill', weight: 0.5, value: 10, day: 1, perfect: false },
  ];
  G.ledger.dayTotals[0] = 126;
  // lake fish
  for (let i = 0; i < 4; i++) spawnFish(G.lake, 0, rng);
  for (let i = 0; i < 4; i++) spawnFish(G.lake, 1, rng);
  for (let i = 0; i < 3; i++) spawnFish(G.lake, 2, rng);
  // fight
  const fish = { species: 'old_lunker', band: 2, x: 820, y: 500, size: 1.4, temp: 'stubborn', hooked: true, runDir: { x: 1, y: 0, name: 'right' }, stamina: 0.6 };
  const f = createFight(fish, G.upgrades);
  f.tension = 0.38;
  f.fish = fish;
  G.fight = f;
  G.fisherX = 220;
  G.cast.phase = 'idle';
  return { screen: SCREEN_PLAY, best: 0 };
}