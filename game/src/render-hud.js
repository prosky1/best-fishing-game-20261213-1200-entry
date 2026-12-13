import { FIELD, DAY_SECONDS, QUOTAS, FONT } from './config.js';
import { PALETTE } from './config.js';
import { BAITS } from './config.js';
import { SPECIES } from './species.js';
import { BANDS } from './config.js';
import { UPGRADES } from './shop.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SHOP = 'shop';
export const SCREEN_RESULTS = 'results';

function text(ctx, value, x, y, size, color, align = 'left') {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillText(value, x, y);
}

export function drawHud(ctx, G) {
  // top bar
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, FIELD.width, 56);
  text(ctx, `DAY ${G.day}/3`, 20, 8, 30, '#fff');
  text(ctx, `TIME ${Math.max(0, Math.ceil(G.timeLeft))}`, 180, 8, 30, '#fff');
  text(ctx, `CATCHES ${G.catches}`, 360, 8, 30, '#fff');
  const quota = QUOTAS[G.day - 1] || 120;
  text(ctx, `TODAY ${G.todayValue}/${quota}`, 560, 8, 30, '#fff');
  // progress bar
  ctx.fillStyle = '#333';
  ctx.fillRect(560, 42, 260, 8);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(560, 42, 260 * Math.min(1, G.todayValue / quota), 8);
  text(ctx, `COINS ${G.coins}`, 860, 8, 30, '#fff');
  text(ctx, `BAIT ${G.bait + 1}:${BAITS[G.bait].name}`, 1000, 8, 26, BAITS[G.bait].color);
  // tension gauge drawn separately maybe
}

export function drawTensionGauge(ctx, G) {
  const t = G.fight ? G.fight.tension : 0;
  const x = 20, y = 60, w = 260, h = 28;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x, y, w, h);
  let color = PALETTE.tensionGreen;
  if (t > 0.55) color = PALETTE.tensionYellow;
  if (t > 0.8) color = PALETTE.tensionRed;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * t, h);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // sweet zone marker
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x + w * 0.22, y, w * (0.55 - 0.22), h);
  text(ctx, 'TENSION', x, y - 22, 16, '#fff');
  // red pulse
  if (t > 0.8) {
    ctx.strokeStyle = 'rgba(255,68,68,0.6)';
    ctx.lineWidth = 6;
    ctx.strokeRect(2, 2, FIELD.width - 4, FIELD.height - 4);
  }
  if (G.fight) {
    text(ctx, `STAMINA ${Math.round(G.fight.fish.stamina * 100)}%`, x + w + 12, y + 4, 20, '#fff');
  }
}

export function drawLedger(ctx, G) {
  // right panel paper
  const x = 980, y = 70, w = 280, h = 560;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('LEDGER', x + 12, y + 10);
  let yy = y + 40;
  // last catches
  ctx.font = `14px ${FONT}`;
  const catches = G.ledger ? G.ledger.catches.slice(0, 8) : [];
  for (const c of catches) {
    const sp = SPECIES.find((s) => s.id === c.species);
    ctx.fillText(`${sp ? sp.name : c.species} ${c.weight.toFixed(1)}kg ${c.value}c`, x + 12, yy);
    yy += 18;
  }
  yy += 8;
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText(`Day total: ${G.ledger ? G.ledger.dayTotals[G.day - 1] : 0}`, x + 12, yy);
  yy += 24;
  // logbook grid
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('LOGBOOK', x + 12, yy); yy += 20;
  const lb = G.ledger ? G.ledger.logbook ? null : null : null;
  const entries = G.ledger ? SPECIES.map((sp) => ({ id: sp.id, name: sp.name, discovered: G.ledger.discovered.has(sp.id), bestWeight: G.ledger.bestWeight[sp.id] })) : [];
  ctx.font = `12px ${FONT}`;
  let col = 0;
  for (const e of entries) {
    const gx = x + 12 + (col % 2) * 132;
    const gy = yy + Math.floor(col / 2) * 34;
    ctx.fillStyle = e.discovered ? '#2a1f14' : '#9a8a6a';
    ctx.fillText(e.discovered ? `${e.name}` : '?', gx, gy);
    if (e.discovered && e.bestWeight) {
      ctx.fillStyle = '#5a4a2a';
      ctx.fillText(`${e.bestWeight.toFixed(1)}kg`, gx, gy + 14);
    }
    col++;
  }
}

export function drawShop(ctx, G) {
  // overlay panel
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const x = 120, y = 80, w = 1040, h = 560;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a7a5a';
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 36px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('SHOP — Between Days', FIELD.width / 2, y + 16);
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`Coins: ${G.coins}    Day total: ${G.ledger.dayTotals[G.day - 1] || 0}`, x + 24, y + 64);
  let yy = y + 110;
  for (const up of UPGRADES) {
    const owned = G.upgrades.owned.has(up.id);
    ctx.fillStyle = owned ? '#7a6a4a' : PALETTE.paperInk;
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText(`${up.name}  ${owned ? '[OWNED]' : up.price + 'c'}`, x + 24, yy);
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = '#5a4a2a';
    ctx.fillText(up.desc, x + 24, yy + 26);
    yy += 70;
  }
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.textAlign = 'center';
  ctx.fillText('Click number 1-6 to buy. Enter/Space continue. B closes.', FIELD.width / 2, y + h - 40);
}

export function drawTitle(ctx, G) {
  ctx.fillStyle = PALETTE.skyTop;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // water preview
  ctx.fillStyle = '#1f5a82';
  ctx.fillRect(0, 360, FIELD.width, 360);
  ctx.fillStyle = '#fff';
  ctx.font = `bold 64px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SLACK & LEDGER', FIELD.width / 2, 120);
  ctx.font = `24px ${FONT}`;
  ctx.fillText('Give line, or lose it.', FIELD.width / 2, 170);
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'left';
  const lines = [
    'REEL (Space/click) while fish turns: stamina drains.',
    'REEL against its run: TENSION climbs green -> yellow -> red -> SNAP.',
    'GIVE SLACK (Shift/S) in a run: tension falls, fish recovers.',
    'Keep tension in GREEN sweet zone for fastest drain.',
    'No red touch = PERFECT catch bonus.',
    '',
    'Depth bands: SUNLIT / REEDS / DEEP LEDGE. Bait 1-4. Cast hold+release.',
    'W/S sink/raise bait. A/D move on dock. B shop. M mute. R restart.',
  ];
  let yy = 230;
  for (const l of lines) { ctx.fillText(l, 120, yy); yy += 30; }
  ctx.textAlign = 'center';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText('Press Enter/Space/click to START', FIELD.width / 2, 560);
  // tension gauge demo
  ctx.fillStyle = '#333';
  ctx.fillRect(400, 600, 480, 24);
  ctx.fillStyle = PALETTE.tensionGreen; ctx.fillRect(400, 600, 480 * 0.35, 24);
  ctx.fillStyle = PALETTE.tensionYellow; ctx.fillRect(400 + 480 * 0.55, 600, 480 * 0.25, 24);
  ctx.fillStyle = PALETTE.tensionRed; ctx.fillRect(400 + 480 * 0.8, 600, 480 * 0.2, 24);
  ctx.strokeStyle = '#fff'; ctx.strokeRect(400, 600, 480, 24);
}

export function drawResults(ctx, G) {
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(200, 120, 880, 480);
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 48px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('RESULTS', FIELD.width / 2, 150);
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText(`Total value: ${G.totalValue}`, FIELD.width / 2, 220);
  ctx.fillText(`Catches: ${G.catches}`, FIELD.width / 2, 260);
  ctx.fillText(`Perfects: ${G.perfects}`, FIELD.width / 2, 300);
  ctx.fillText(`Species found: ${G.ledger.discovered.size}/12`, FIELD.width / 2, 340);
  const grade = G.grade || 'C';
  ctx.font = `bold 72px ${FONT}`;
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText(grade, FIELD.width / 2, 400);
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.fillText('Press R to play again', FIELD.width / 2, 520);
}