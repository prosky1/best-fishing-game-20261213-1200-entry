import { BANDS } from './config.js';
import { speciesById } from './species.js';

export function createCast() {
  return {
    phase: 'idle', // idle, charging, flying, float
    power: 0,
    chargeStart: 0,
    bobber: { x: 640, y: 80, vx: 0, vy: 0 },
    depthY: 90,
    targetDepthY: 90,
    bite: { active: false, fish: null, timer: 0, window: 1.4 },
    hookedFish: null,
  };
}

export function castPower(cast, charging, dt) {
  if (charging) {
    if (cast.phase !== 'charging') {
      cast.phase = 'charging';
      cast.power = 0;
      cast.chargeStart = performance.now();
    }
    cast.power = Math.min(1, cast.power + dt * 1.6);
  } else {
    if (cast.phase === 'charging') {
      // release
      cast.phase = 'flying';
    }
  }
}

export function launchCast(cast, fisherX, reach, rng) {
  const p = cast.power || 0.5;
  cast.bobber.x = fisherX;
  cast.bobber.y = 78;
  const dir = (Math.random() - 0.5) * 0.6;
  cast.bobber.vx = dir * 80 + (reach - 640) * 0.05;
  cast.bobber.vy = -320 - p * 360;
  cast.power = 0;
}

export function updateCast(cast, dt, lake, G) {
  const rng = G.rng;
  if (cast.phase === 'charging') return;
  if (cast.phase === 'flying') {
    cast.bobber.vy += 620 * dt;
    cast.bobber.x += cast.bobber.vx * dt;
    cast.bobber.y += cast.bobber.vy * dt;
    if (cast.bobber.y >= 92) {
      cast.bobber.y = 92;
      cast.phase = 'float';
      cast.depthY = 92;
      cast.targetDepthY = 92;
      if (G.audio) G.audio.plip();
    }
    cast.bobber.x = Math.max(40, Math.min(1240, cast.bobber.x));
    return;
  }
  if (cast.phase === 'float') {
    // drift current
    cast.bobber.x += lake.current * 28 * dt;
    cast.bobber.x = Math.max(40, Math.min(1240, cast.bobber.x));
    // sink/raise handled externally via sinkBait, but ease
    cast.depthY += (cast.targetDepthY - cast.depthY) * Math.min(1, dt * 6);
    cast.bobber.y = cast.depthY;
    // bite detection
    if (!cast.bite.active) {
      // find candidate fish
      let cand = null;
      let bestD = 70;
      for (const f of lake.fish) {
        if (f.hooked) continue;
        if (f.biteCooldown > 0) continue;
        const band = BANDS[f.band];
        if (cast.depthY < band.top || cast.depthY > band.bottom) continue;
        const d = Math.hypot(f.x - cast.bobber.x, f.y - cast.depthY);
        if (d < bestD) { bestD = d; cand = f; }
      }
      if (cand) {
        // approach
        const sp = speciesById(cand.species);
        const match = sp.bait === G.bait;
        cand._approach = (cand._approach || 0) + dt * (match ? 2.2 : 0.6);
        if (cand._approach > (match ? 1.0 : 2.5)) {
          // bite
          cast.bite.active = true;
          cast.bite.fish = cand;
          cast.bite.timer = cast.bite.window;
          cand.hooked = false;
          if (G.audio) G.audio.bite();
        }
      }
    } else {
      cast.bite.timer -= dt;
      // bobber plunge visual: lower depthY slightly
      cast.depthY = Math.min(cast.depthY + 6 * dt, cast.targetDepthY + 12);
      if (cast.bite.timer <= 0) {
        // miss -> maybe steal bait
        const fish = cast.bite.fish;
        if (Math.random() < 0.35) {
          // stolen: reset
        }
        cast.bite.active = false;
        cast.bite.fish = null;
        cast.phase = 'idle';
        cast.depthY = 90;
        cast.targetDepthY = 90;
        if (fish) fish.biteCooldown = 3;
      }
    }
  }
}

export function sinkBait(cast, dir, dt) {
  if (cast.phase !== 'float') return;
  const step = 160 * dt;
  cast.targetDepthY += dir * step;
  cast.targetDepthY = Math.max(92, Math.min(620, cast.targetDepthY));
}

export function biteWindow(cast) {
  return cast.bite.active ? cast.bite.timer : 0;
}

export function tryHook(cast, G) {
  if (!cast.bite.active) return null;
  const fish = cast.bite.fish;
  cast.bite.active = false;
  cast.bite.fish = null;
  cast.phase = 'idle';
  cast.depthY = 90;
  cast.targetDepthY = 90;
  if (fish) fish.hooked = true;
  return fish;
}