import { FIELD, STEP, DAY_SECONDS, QUOTAS } from './config.js';
import { PALETTE } from './config.js';
import { BAITS } from './config.js';
import { BANDS } from './config.js';
import { SPECIES, speciesById } from './species.js';
import { createRandom } from './random.js';
import { createLake, updateLake } from './lake.js';
import { createCast, castPower, launchCast, updateCast, sinkBait, tryHook } from './cast.js';
import { createFight, tensionStep } from './fight.js';
import { createLedger, recordCatch, dayValue } from './ledger.js';
import { createUpgrades } from './shop.js';
import { buyUpgrade, UPGRADES } from './shop.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { drawWater, drawFish, drawFisher, drawLine } from './render-lake.js';
import { drawHud, drawTensionGauge, drawLedger, drawShop, drawTitle, drawResults, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_SHOP, SCREEN_RESULTS } from './render-hud.js';
import { stageShot } from './screenshot-scenes.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const rng = createRandom(seed);
const audio = createAudio();

function makeState() {
  return {
    screen: SCREEN_TITLE,
    day: 1,
    timeLeft: DAY_SECONDS,
    catches: 0,
    todayValue: 0,
    coins: 0,
    bait: 0,
    fisherX: 640,
    upgrades: createUpgrades(),
    ledger: createLedger(),
    lake: createLake(rng),
    cast: createCast(),
    fight: null,
    totalValue: 0,
    perfects: 0,
    grade: 'C',
    muted: false,
    ledgerFocus: false,
    rng,
  };
}

let G = makeState();
G.audio = audio;

const input = createInput(canvas);

function computeGrade(G) {
  let score = G.totalValue + G.perfects * 40 + G.ledger.discovered.size * 15;
  if (score >= 900) return 'S';
  if (score >= 600) return 'A';
  if (score >= 350) return 'B';
  return 'C';
}

function restartAll() {
  G = makeState();
  G.audio = audio;
  if (audio.state.muted) audio.setMuted(true);
}

function toggleShop() {
  if (G.screen === SCREEN_SHOP) G.screen = SCREEN_PLAY;
  else if (G.screen === SCREEN_PLAY) G.screen = SCREEN_SHOP;
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Digit1' || e.code === 'Numpad1') G.bait = 0;
  else if (e.code === 'Digit2' || e.code === 'Numpad2') G.bait = 1;
  else if (e.code === 'Digit3' || e.code === 'Numpad3') G.bait = 2;
  else if (e.code === 'Digit4' || e.code === 'Numpad4') G.bait = 3;
  else if (e.code === 'KeyB') toggleShop();
  else if (e.code === 'KeyM') { const m = !audio.state.muted; audio.setMuted(m); G.muted = m; }
  else if (e.code === 'KeyR') restartAll();
  else if (e.code === 'KeyL') G.ledgerFocus = !G.ledgerFocus;
  else if (G.screen === SCREEN_SHOP && e.code >= 'Digit1' && e.code <= 'Digit6') {
    const idx = parseInt(e.code.slice(5), 10) - 1;
    if (idx >= 0 && idx < UPGRADES.length) buyUpgrade(G, UPGRADES[idx].id);
  }
});

function update(dt) {
  const rng = G.rng;
  if (G.screen === SCREEN_TITLE) {
    updateLake(G.lake, dt, rng);
    return;
  }
  if (G.screen === SCREEN_PAUSED || G.screen === SCREEN_SHOP || G.screen === SCREEN_RESULTS) return;

  // movement
  const dir = input.direction();
  G.fisherX += dir * 260 * dt;
  const maxDock = G.upgrades.longerDock ? 1180 : 1080;
  G.fisherX = Math.max(80, Math.min(maxDock, G.fisherX));

  // cast charging
  if (!G.fight) {
    if (input.state.reel && G.cast.phase !== 'flying' && G.cast.phase !== 'float') {
      castPower(G.cast, true, dt);
    } else {
      if (G.cast.phase === 'charging') {
        launchCast(G.cast, G.fisherX, maxDock, rng);
        G.cast.phase = 'flying';
        audio.whoosh();
      }
    }
  }

  if (G.cast.phase !== 'idle') updateCast(G.cast, dt, G.lake, G);

  // sink/raise
  if (G.cast.phase === 'float') {
    const w = input.consumeWheel();
    if (input.state.raise || w < 0) sinkBait(G.cast, -1, dt);
    if (input.state.sink || w > 0) sinkBait(G.cast, 1, dt);
  } else {
    input.consumeWheel();
  }

  const actions = input.takeActions();
  if (actions & 2) { // hook
    if (G.cast.bite && G.cast.bite.active) {
      const fish = tryHook(G.cast, G);
      if (fish) {
        G.fight = createFight(fish, G.upgrades);
        fish.hooked = true;
      }
    }
  }

  if (G.fight) {
    const st = tensionStep(G.fight, dt, { reel: input.state.reel, slack: input.state.slack });
    if (st === 'snap') {
      audio.snap();
      G.fight.fish.dead = true;
      G.fight = null;
      G.cast.phase = 'idle';
    } else if (st === 'catch') {
      const fish = G.fight.fish;
      const sp = speciesById(fish.species);
      let value = sp.value;
      if (sp.band === 2 && G.upgrades.lantern) value = Math.round(value * 1.5);
      const perfect = G.fight.perfect;
      if (perfect) { value += Math.round(value * 0.25); G.perfects++; }
      const weight = Math.round((sp.wMin + rng() * (sp.wMax - sp.wMin)) * 10) / 10;
      recordCatch(G.ledger, sp.id, weight, value, G.day, perfect);
      G.catches++;
      G.todayValue += value;
      G.coins += value;
      G.totalValue += value;
      audio.catchChime();
      G.fight = null;
      G.cast.phase = 'idle';
    }
  }

  updateLake(G.lake, dt, rng);

  G.timeLeft -= dt;
  if (G.timeLeft <= 0) {
    G.timeLeft = 0;
    if (G.day >= 3) {
      G.grade = computeGrade(G);
      G.screen = SCREEN_RESULTS;
    } else {
      G.day++;
      G.todayValue = 0;
      G.timeLeft = DAY_SECONDS + (G.upgrades.coffee ? 15 : 0);
      G.screen = SCREEN_SHOP;
    }
  }

  // bait bits from actions? already keydown
  if (actions & 1) { /* confirm */ 
    // handled below
  }
  // confirm start from title/shop already via actions? We'll handle confirm
  if (actions & 1) {
    if (G.screen === SCREEN_TITLE) G.screen = SCREEN_PLAY;
  }
  if (actions & 4) { // pause
    if (G.screen === SCREEN_PLAY) G.screen = SCREEN_PAUSED;
    else if (G.screen === SCREEN_PAUSED) G.screen = SCREEN_PLAY;
  }
  if (actions & 8) toggleShop();
  if (actions & 32) { const m = !audio.state.muted; audio.setMuted(m); G.muted = m; }
  if (actions & 64) restartAll();
  if (actions & 1) {
    if (G.screen === SCREEN_SHOP) G.screen = SCREEN_PLAY;
    if (G.screen === SCREEN_RESULTS) restartAll();
    if (G.screen === SCREEN_PAUSED) G.screen = SCREEN_PLAY;
  }
}

function draw() {
  const ctx = canvas.getContext('2d');
  // scale
  // We'll render at fixed 1280x720 by setting canvas size once
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = PALETTE.skyTop;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (G.screen === SCREEN_TITLE) {
    drawTitle(ctx, G);
    return;
  }
  drawWater(ctx, G);
  drawFish(ctx, G);
  drawFisher(ctx, G);
  drawLine(ctx, G);
  drawHud(ctx, G);
  drawTensionGauge(ctx, G);
  drawLedger(ctx, G);
  if (G.screen === SCREEN_PAUSED) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2);
  }
  if (G.screen === SCREEN_SHOP) drawShop(ctx, G);
  if (G.screen === SCREEN_RESULTS) drawResults(ctx, G);
}

// canvas size
function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(FIELD.width * ratio);
  canvas.height = Math.round(FIELD.height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
resize();
window.addEventListener('resize', resize);

// audio init on first interaction
let audioStarted = false;
function startAudio() {
  if (audioStarted) return;
  audioStarted = true;
  audio.ensure();
}
canvas.addEventListener('pointerdown', startAudio, { once: false });
window.addEventListener('keydown', startAudio, { once: false });

const MAX_FRAME = 0.25;
let accumulator = 0;
let last = performance.now();

function frame(now) {
  requestAnimationFrame(frame);
  const dtFrame = Math.min((now - last) / 1000, MAX_FRAME);
  last = now;
  if (shot) return;
  accumulator += dtFrame;
  while (accumulator >= STEP) {
    update(STEP);
    accumulator -= STEP;
    if (G.screen === SCREEN_PAUSED || G.screen === SCREEN_SHOP || G.screen === SCREEN_RESULTS || G.screen === SCREEN_TITLE) {
      // still allow? break to avoid running when paused
      // but title animates water via update? We called update title earlier; paused skip. Break.
      // Actually if paused, update returns early; can continue draining? We'll break to save.
      break;
    }
  }
  draw();
}
requestAnimationFrame(frame);

// shot mode
if (shot) {
  stageShot(shot, G);
  draw();
  draw();
  window.__shotReady = true;
}