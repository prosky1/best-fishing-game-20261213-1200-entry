import { BANDS } from './config.js';
import { SPECIES, speciesInBand } from './species.js';

export function createLake(rng) {
  return { fish: [], current: 0.3, spawnTimer: 0, rng };
}

export function bandAtY(y) {
  for (const b of BANDS) if (y >= b.top && y <= b.bottom) return b;
  return y < BANDS[0].top ? BANDS[0] : BANDS[BANDS.length - 1];
}

export function spawnFish(lake, bandId, rng) {
  const list = speciesInBand(bandId);
  if (list.length === 0) return null;
  const sp = list[Math.floor(rng() * list.length)];
  const band = BANDS[bandId];
  const f = {
    species: sp.id,
    band: bandId,
    x: 60 + rng() * (1280 - 120),
    y: band.top + 20 + rng() * (band.bottom - band.top - 40),
    vx: (rng() - 0.5) * 40,
    vy: (rng() - 0.5) * 12,
    phase: rng() * Math.PI * 2,
    size: 0.9 + rng() * 0.4,
    biteCooldown: 2 + rng() * 4,
  };
  lake.fish.push(f);
  return f;
}

export function updateLake(lake, dt, rng) {
  // current drift varies slowly
  lake.current = 0.25 + Math.sin(performance.now() / 4000) * 0.15;
  // spawn to maintain population ~5 per band
  lake.spawnTimer -= dt;
  if (lake.spawnTimer <= 0) {
    for (let b = 0; b < BANDS.length; b++) {
      const count = lake.fish.filter((f) => f.band === b && !f.hooked).length;
      if (count < 5) spawnFish(lake, b, rng);
    }
    lake.spawnTimer = 1.2;
  }
  for (const f of lake.fish) {
    if (f.hooked) continue;
    const band = BANDS[f.band];
    f.phase += dt * 1.5;
    const sp = SPECIES.find((s) => s.id === f.species);
    const speed = sp.temp === 'runner' ? 70 : sp.temp === 'diver' ? 45 : 35;
    f.vx += (Math.sin(f.phase) * 20 + lake.current * 30) * dt;
    f.vx = Math.max(-speed, Math.min(speed, f.vx));
    f.x += f.vx * dt;
    f.y += Math.sin(f.phase * 0.7) * 8 * dt;
    f.y = Math.max(band.top + 8, Math.min(band.bottom - 8, f.y));
    if (f.x < 40) { f.x = 40; f.vx = Math.abs(f.vx); }
    if (f.x > 1240) { f.x = 1240; f.vx = -Math.abs(f.vx); }
    if (f.biteCooldown > 0) f.biteCooldown -= dt;
  }
  // remove offscreen? keep
  lake.fish = lake.fish.filter((f) => !f.dead);
}