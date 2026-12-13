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
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, FIELD.width, 52);
  text(ctx, `DAY ${G.day}/3`, 16, 8, 26, '#fff');
  text(ctx, `TIME ${Math.max(0, Math.ceil(G.timeLeft))}`, 150, 8, 26, '#fff');
  text(ctx, `CATCHES ${G.catches}`, 300, 8, 26, '#fff');
  const quota = QUOTAS[G.day - 1] || 120;
  text(ctx, `TODAY ${G.todayValue}/${quota}`, 470, 8, 26, '#fff');
  ctx.fillStyle = '#333';
  ctx.fillRect(470, 38, 180, 6);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(470, 38, 180 * Math.min(1, G.todayValue / quota), 6);
  text(ctx, `COINS ${G.coins}`, 680, 8, 26, '#fff');
  text(ctx, `BAIT ${G.bait + 1}:${BAITS[G.bait].name}`, 820, 8, 24, BAITS[G.bait].color);
  // stamina not on dock; drawn in tension gauge area below
}

export function drawTensionGauge(ctx, G) {
  const t = G.fight ? G.fight.tension : 0;
  const x = 980, y = 18, w = 260, h = 20;
  // full scale background segments
  ctx.fillStyle = PALETTE.tensionGreen;
  ctx.fillRect(x, y, w * 0.55, h);
  ctx.fillStyle = PALETTE.tensionYellow;
  ctx.fillRect(x + w * 0.55, y, w * 0.25, h);
  ctx.fillStyle = PALETTE.tensionRed;
  ctx.fillRect(x + w * 0.8, y, w * 0.2, h);
  // dim overlay
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x, y, w, h);
  // fill to current
  let color = PALETTE.tensionGreen;
  if (t > 0.55) color = PALETTE.tensionYellow;
  if (t > 0.8) color = PALETTE.tensionRed;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * t, h);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // marker
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(x + w * t, y - 4);
  ctx.lineTo(x + w * t + 6, y - 10);
  ctx.lineTo(x + w * t - 6, y - 10);
  ctx.closePath();
  ctx.fill();
  text(ctx, 'TENSION', x, y - 16, 12, '#fff');
  // stamina
  if (G.fight) {
    text(ctx, `STAMINA ${Math.round(G.fight.fish.stamina * 100)}%`, x, y + h + 2, 12, '#fff');
  }
  // red pulse
  if (t > 0.8) {
    ctx.strokeStyle = 'rgba(255,68,68,0.7)';
    ctx.lineWidth = 8;
    ctx.strokeRect(2, 2, FIELD.width - 4, FIELD.height - 4);
  }
}

export function drawLedger(ctx, G) {
  const x = 990, y = 60, w = 270, h = 660;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('LEDGER', x + 12, y + 8);
  let yy = y + 34;
  ctx.font = `14px ${FONT}`;
  const catches = G.ledger ? G.ledger.catches.slice(0, 6) : [];
  for (const c of catches) {
    const sp = SPECIES.find((s) => s.id === c.species);
    ctx.fillText(`${sp ? sp.name : c.species} ${c.weight.toFixed(1)}kg ${c.value}c`, x + 12, yy);
    yy += 18;
  }
  yy += 6;
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText(`Day total: ${G.ledger ? G.ledger.dayTotals[G.day - 1] || 0 : 0}`, x + 12, yy); yy += 20;
  ctx.fillText(`Perfects: ${G.perfects || 0}`, x + 12, yy); yy += 20;
  const quota = QUOTAS[G.day - 1] || 120;
  ctx.fillText(`Quota: ${G.todayValue}/${quota}`, x + 12, yy); yy += 16;
  ctx.fillStyle = '#333';
  ctx.fillRect(x + 12, yy, w - 24, 8);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(x + 12, yy, (w - 24) * Math.min(1, G.todayValue / quota), 8);
  yy += 20;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('LOGBOOK', x + 12, yy); yy += 18;
  ctx.font = `12px ${FONT}`;
  const entries = SPECIES.map((sp) => ({ id: sp.id, name: sp.name, discovered: G.ledger.discovered.has(sp.id), bestWeight: G.ledger.bestWeight[sp.id] }));
  for (const e of entries) {
    ctx.fillStyle = e.discovered ? '#2a1f14' : '#9a8a6a';
    ctx.fillText(e.discovered ? `${e.name} ${e.bestWeight ? e.bestWeight.toFixed(1)+'kg' : ''}` : '?', x + 12, yy);
    yy += 16;
  }
  yy += 6;
  // best catch card
  if (G.ledger.catches.length > 0) {
    const best = G.ledger.catches.reduce((a,b)=> a.value>b.value?a:b);
    const sp = SPECIES.find((s)=>s.id===best.species);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(x+12, yy, w-24, 46);
    ctx.strokeStyle = '#8a7a5a'; ctx.strokeRect(x+12, yy, w-24, 46);
    ctx.fillStyle = PALETTE.paperInk;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText('BEST CATCH', x+18, yy+4);
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText(`${sp?sp.name:best.species} ${best.weight.toFixed(1)}kg  ${best.value}c`, x+18, yy+22);
    yy += 52;
  }
  // species value table
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('SPECIES VALUES', x+12, yy); yy += 14;
  ctx.font = `11px ${FONT}`;
  for (const sp of SPECIES) {
    if (G.ledger.discovered.has(sp.id)) {
      ctx.fillText(`${sp.name}: ${sp.value}c`, x+12, yy);
      yy += 13;
    }
  }
  yy += 4;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('CONTROLS', x + 12, yy); yy += 14;
  ctx.font = `11px ${FONT}`;
  const controls = ['Hold Space/click cast', 'W/S sink/raise bait', 'A/D move dock', 'Space reel, Shift slack', 'B shop, M mute, R restart'];
  for (const c of controls) { ctx.fillText(c, x + 12, yy); yy += 13; }
  yy += 4;
  ctx.fillStyle = '#5a4a2a';
  ctx.font = `12px ${FONT}`;
  ctx.fillText('Buy upgrades with B (pauses)', x + 12, yy); yy += 14;
  ctx.fillText('L toggles ledger focus', x + 12, yy); yy += 16;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('BAIT KEYS', x + 12, yy); yy += 14;
  ctx.font = `11px ${FONT}`;
  for (let i = 0; i < 4; i++) {
    ctx.fillText(`${i+1}: ${['Worm','Spinner','Glow grub','Bread'][i]}`, x + 12, yy); yy += 13;
  }
  yy += 6;
  ctx.fillStyle = '#5a4a2a';
  ctx.font = `11px ${FONT}`;
  ctx.fillText('Next shop: between days', x + 12, yy); yy += 13;
  ctx.fillText('Endless dusk, endless fish.', x + 12, yy); yy += 16;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('TIPS', x + 12, yy); yy += 14;
  ctx.font = `11px ${FONT}`;
  const tips = ['Green tension = safe reel', 'Red = snap risk', 'Slack lowers tension', 'Perfect = +25% value', 'Lantern reveals deep fish'];
  for (const t of tips) { ctx.fillText(t, x + 12, yy); yy += 13; }
  yy += 6;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('BANDS', x + 12, yy); yy += 14;
  ctx.font = `11px ${FONT}`;
  ctx.fillText('SUNLIT: perch, pike, eel', x + 12, yy); yy += 13;
  ctx.fillText('REEDS: bass, catfish, carp', x + 12, yy); yy += 13;
  ctx.fillText('DEEP: stonefish, eye, lunker', x + 12, yy); yy += 13;
}

export function drawShop(ctx, G) {
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const x = 100, y = 70, w = 1080, h = 580;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a7a5a';
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 34px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('SHOP — Between Days', FIELD.width / 2, y + 14);
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`Coins: ${G.coins}    Prev day total: ${G.ledger.dayTotals[G.day - 2] || 0}`, x + 24, y + 60);
  // left column upgrades
  let yy = y + 100;
  const colW = 520;
  for (const up of UPGRADES) {
    const owned = G.upgrades.owned.has(up.id);
    ctx.fillStyle = owned ? '#7a6a4a' : PALETTE.paperInk;
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(`${up.name}  ${owned ? '[OWNED]' : up.price + 'c'}`, x + 24, yy);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = '#5a4a2a';
    ctx.fillText(up.desc, x + 24, yy + 24);
    yy += 62;
  }
  // right column ledger summary
  let ry = y + 100;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('LEDGER SUMMARY', x + colW + 40, ry); ry += 30;
  ctx.font = `14px ${FONT}`;
  ctx.fillText(`Coins: ${G.coins}`, x + colW + 40, ry); ry += 20;
  ctx.fillText(`Prev day total: ${G.ledger.dayTotals[G.day - 2] || 0}`, x + colW + 40, ry); ry += 20;
  ctx.fillText(`Perfects: ${G.perfects}`, x + colW + 40, ry); ry += 20;
  ctx.fillText(`Species found: ${G.ledger.discovered.size}/12`, x + colW + 40, ry); ry += 24;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('LOGBOOK', x + colW + 40, ry); ry += 18;
  ctx.font = `12px ${FONT}`;
  for (const sp of SPECIES) {
    if (G.ledger.discovered.has(sp.id)) {
      ctx.fillText(`${sp.name} ${G.ledger.bestWeight[sp.id]?G.ledger.bestWeight[sp.id].toFixed(1)+'kg':''}`, x + colW + 40, ry);
      ry += 14;
    }
  }
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillStyle = PALETTE.paperInk;
  ctx.textAlign = 'center';
  ctx.fillText('Press 1-6 to buy. Enter/Space continue.', FIELD.width / 2, y + h - 36);
}

export function drawTitle(ctx, G) {
  ctx.fillStyle = PALETTE.skyTop;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // water preview bands
  const bands = BANDS;
  for (const b of bands) {
    const g = ctx.createLinearGradient(0, b.top + 200, 0, b.bottom + 200);
    g.addColorStop(0, b.water); g.addColorStop(1, b.water2);
    ctx.fillStyle = g;
    ctx.fillRect(0, b.top + 200, FIELD.width, b.bottom - b.top);
  }
  // reeds
  ctx.fillStyle = '#2e5a3a';
  for (let x = 20; x < FIELD.width; x += 50) {
    ctx.fillRect(x, 470, 4, 40);
  }
  // drawn fish silhouettes
  ctx.fillStyle = '#ffd27f';
  ctx.beginPath(); ctx.ellipse(200, 320, 26, 12, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#7cffb2';
  ctx.beginPath(); ctx.ellipse(320, 320, 14, 16, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#7c4dff';
  ctx.beginPath(); ctx.ellipse(900, 560, 30, 13, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 64px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SLACK & LEDGER', FIELD.width / 2, 110);
  ctx.font = `24px ${FONT}`;
  ctx.fillText('Give line, or lose it.', FIELD.width / 2, 160);
  ctx.font = `bold 20px ${FONT}`;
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
  let yy = 210;
  for (const l of lines) { ctx.fillText(l, 120, yy); yy += 28; }
  ctx.textAlign = 'center';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText('Press Enter/Space/click to START', FIELD.width / 2, 520);
  // tension gauge demo
  ctx.fillStyle = PALETTE.tensionGreen; ctx.fillRect(400, 560, 480*0.55, 22);
  ctx.fillStyle = PALETTE.tensionYellow; ctx.fillRect(400+480*0.55, 560, 480*0.25, 22);
  ctx.fillStyle = PALETTE.tensionRed; ctx.fillRect(400+480*0.8, 560, 480*0.2, 22);
  ctx.strokeStyle = '#fff'; ctx.strokeRect(400, 560, 480, 22);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui'; ctx.textAlign='left';
  ctx.fillText('TENSION', 400, 540);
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