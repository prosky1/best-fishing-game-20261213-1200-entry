import { TEMPERAMENTS } from './config.js';

export function createFight(fish, upgrades) {
  return {
    fish,
    tension: 0.15,
    stamina: 1,
    runDir: { x: 1, y: 0, name: 'right' },
    runTimer: 0.8 + Math.random() * 0.6,
    redTouched: false,
    perfect: true,
    elapsed: 0,
    upgrades,
    thrash: 0,
  };
}

const RUNS = [
  { x: -1, y: 0, name: 'left' },
  { x: 1, y: 0, name: 'right' },
  { x: 0, y: 1, name: 'down' },
];

export function fishRun(fight, dt) {
  fight.runTimer -= dt;
  if (fight.runTimer <= 0) {
    fight.runDir = RUNS[Math.floor(Math.random() * RUNS.length)];
    const temp = TEMPERAMENTS[fight.fish.temp] || TEMPERAMENTS.gentle;
    fight.runTimer = temp.runEvery * (0.7 + Math.random() * 0.6);
  }
  const sp = fight.fish;
  const speed = sp.temp === 'runner' ? 90 : sp.temp === 'diver' ? 60 : 50;
  sp.x += fight.runDir.x * speed * dt;
  sp.y += fight.runDir.y * speed * dt;
  sp.x = Math.max(60, Math.min(1220, sp.x));
  const band = sp.bandY || 300;
  // keep within water
  sp.y = Math.max(120, Math.min(620, sp.y));
  fight.thrash = Math.min(1, fight.thrash + dt * 2);
}

export function reelOrSlack(fight, dt, inputs) {
  const temp = TEMPERAMENTS[fight.fish.temp] || TEMPERAMENTS.gentle;
  const lineFactor = fight.upgrades && fight.upgrades.strongerLine ? 0.7 : 1.0;
  const reelFactor = fight.upgrades && fight.upgrades.fasterReel ? 1.15 : 1.0;

  // natural decay
  fight.tension -= 0.22 * dt;
  if (inputs.reel) {
    fight.tension += 0.85 * lineFactor * dt;
    // reel against run costs more
    if (fight.runDir.x !== 0 || fight.runDir.y !== 0) fight.tension += 0.35 * lineFactor * dt;
  }
  if (inputs.slack) {
    fight.tension -= 1.1 * dt;
    fight.fish.stamina = Math.min(1, fight.fish.stamina + 0.09 * dt);
    // fish swims farther
    fight.fish.x += fight.runDir.x * 40 * dt;
    fight.fish.y += fight.runDir.y * 40 * dt;
  }
  fight.tension = Math.max(0, Math.min(1, fight.tension));

  if (fight.tension >= 0.8) {
    fight.redTouched = true;
    fight.perfect = false;
  }

  // stamina drain fastest in green zone
  const green = fight.tension >= 0.22 && fight.tension <= 0.55;
  if (green && inputs.reel) {
    fight.fish.stamina -= temp.staminaDrain * 0.55 * reelFactor * dt;
  } else if (inputs.reel) {
    fight.fish.stamina -= temp.staminaDrain * 0.25 * reelFactor * dt;
  }
  fight.fish.stamina = Math.max(0, fight.fish.stamina);

  fight.elapsed += dt;
  if (fight.tension >= 1.0) return 'snap';
  if (fight.fish.stamina <= 0) return 'catch';
  return 'fighting';
}

export function tensionStep(fight, dt, inputs) {
  fishRun(fight, dt);
  return reelOrSlack(fight, dt, inputs);
}