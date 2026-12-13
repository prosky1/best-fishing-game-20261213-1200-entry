import { FIELD } from './config.js';
import { BANDS } from './config.js';
import { PALETTE } from './config.js';
import { SPECIES, speciesById } from './species.js';

export function drawWater(ctx, G) {
  // sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 260);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, PALETTE.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, 260);
  // sun
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1080, 90, 46, 0, Math.PI * 2);
  ctx.fill();
  // distant treeline
  ctx.fillStyle = '#1a0f2a';
  for (let x = 0; x < FIELD.width; x += 60) {
    ctx.fillRect(x, 230 - ((x * 7) % 40), 50, 40);
  }
  // dock
  ctx.fillStyle = PALETTE.dock;
  ctx.fillRect(0, 60, FIELD.width, 30);
  ctx.fillStyle = PALETTE.dockLight;
  for (let x = 0; x < FIELD.width; x += 40) ctx.fillRect(x + 4, 62, 32, 26);

  // water bands
  for (const b of BANDS) {
    const g = ctx.createLinearGradient(0, b.top, 0, b.bottom);
    g.addColorStop(0, b.water);
    g.addColorStop(1, b.water2);
    ctx.fillStyle = g;
    ctx.fillRect(0, b.top, FIELD.width, b.bottom - b.top);
    // light rays in sunlit
    if (b.id === 0) {
      ctx.strokeStyle = 'rgba(255,255,200,0.08)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(100 + i * 180, b.top);
        ctx.lineTo(60 + i * 180, b.bottom);
        ctx.stroke();
      }
    }
    // reed silhouettes in reeds
    if (b.id === 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      for (let x = 20; x < FIELD.width; x += 55) {
        const h = 30 + (x % 20);
        ctx.fillRect(x, b.bottom - h, 3, h);
        ctx.beginPath();
        ctx.arc(x + 1.5, b.bottom - h, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // deep ledge rocks
    if (b.id === 2) {
      ctx.fillStyle = '#050f1a';
      ctx.fillRect(0, b.bottom - 18, FIELD.width, 18);
      // glowing eyes
      ctx.fillStyle = '#7c4dff';
      for (let x = 80; x < FIELD.width; x += 220) {
        ctx.beginPath(); ctx.arc(x, b.bottom - 30, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 12, b.bottom - 30, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    // band label
    ctx.font = 'bold 14px system-ui';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.textAlign = 'left';
    ctx.fillText(b.name, 12, b.top + 18);
  }

  // current drift particles
  if (G.lake) {
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    for (let i = 0; i < 12; i++) {
      const t = (performance.now() / 1000 + i * 0.4) % 4;
      const x = (i * 110 + t * 60 * (G.lake.current || 0.3)) % FIELD.width;
      const y = 120 + i * 45;
      ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawFish(ctx, G) {
  const lantern = G.upgrades && G.upgrades.lantern;
  for (const f of (G.lake ? G.lake.fish : [])) {
    if (f.hooked && G.fight) continue; // drawn in fight maybe
    const sp = speciesById(f.species);
    if (!sp) continue;
    // shy fish hidden by reeds: only draw if not shy or bait matching? Simpler: draw all but dim
    let glow = false;
    if (sp.band === 2 && lantern) glow = true;
    ctx.save();
    ctx.translate(f.x, f.y);
    const dir = f.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);
    // body
    ctx.fillStyle = sp.color;
    if (glow) { ctx.shadowColor = sp.color; ctx.shadowBlur = 14; }
    // shape
    ctx.beginPath();
    if (sp.shape === 'eel') {
      ctx.ellipse(0, 0, 26 * f.size, 6 * f.size, 0, 0, Math.PI * 2);
    } else if (sp.shape === 'fat' || sp.shape === 'round') {
      ctx.ellipse(0, 0, 16 * f.size, 12 * f.size, 0, 0, Math.PI * 2);
    } else if (sp.shape === 'long' || sp.shape === 'lunker') {
      ctx.ellipse(0, 0, 24 * f.size, 8 * f.size, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(0, 0, 18 * f.size, 10 * f.size, 0, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    // tail
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.moveTo(-18 * f.size, 0);
    ctx.lineTo(-28 * f.size, -8 * f.size);
    ctx.lineTo(-28 * f.size, 8 * f.size);
    ctx.closePath();
    ctx.fill();
    // eye
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(8 * f.size, -2 * f.size, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(9 * f.size, -2 * f.size, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // hooked fish drawn if fight
  if (G.fight && G.fight.fish) {
    const fish = G.fight.fish;
    const sp = speciesById(fish.species);
    ctx.save();
    ctx.translate(fish.x, fish.y);
    const dir = fish.runDir && fish.runDir.x < 0 ? -1 : 1;
    // run direction arrow
    ctx.scale(dir, 1);
    ctx.fillStyle = sp.color;
    ctx.shadowColor = sp.color; ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26 * (fish.size || 1), 11 * (fish.size || 1), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(9, -3, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // arrow
    const rd = fish.runDir || { x: 1, y: 0 };
    ctx.save();
    ctx.translate(fish.x, fish.y - 30);
    ctx.fillStyle = '#ffcc33';
    ctx.font = 'bold 28px system-ui';
    ctx.textAlign = 'center';
    let arrow = '→';
    if (rd.x < 0) arrow = '←';
    else if (rd.y > 0) arrow = '↓';
    ctx.fillText(arrow, 0, 0);
    ctx.restore();
  }
}

export function drawFisher(ctx, G) {
  const fx = G.fisherX || 640;
  const tension = G.fight ? G.fight.tension : 0;
  // rod bend
  const bend = tension * 18;
  ctx.strokeStyle = PALETTE.dockLight;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(fx, 78);
  ctx.quadraticCurveTo(fx + 20, 60 - bend, fx + 40, 40 - bend * 1.5);
  ctx.stroke();
  // fisher body
  ctx.fillStyle = PALETTE.fisher;
  ctx.fillRect(fx - 12, 46, 24, 34);
  // hat
  ctx.fillStyle = PALETTE.hat;
  ctx.fillRect(fx - 16, 38, 32, 10);
  ctx.fillRect(fx - 8, 30, 16, 10);
  // arm
  ctx.strokeStyle = PALETTE.fisher;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fx + 8, 52);
  ctx.lineTo(fx + 34, 44 - bend);
  ctx.stroke();
}

export function drawLine(ctx, G) {
  const fx = G.fisherX || 640;
  const tipX = fx + 40;
  const tipY = 40 - (G.fight ? G.fight.tension * 27 : 0);
  let endX, endY;
  if (G.fight && G.fight.fish) {
    endX = G.fight.fish.x;
    endY = G.fight.fish.y;
  } else if (G.cast && G.cast.phase !== 'idle') {
    endX = G.cast.bobber.x;
    endY = G.cast.bobber.y;
  } else {
    return;
  }
  const slack = (G.cast && G.cast.phase === 'float' && !G.fight) ? 0.0 : 0;
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (slack > 0) {
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + endX) / 2, Math.max(tipY, endY) + 30, endX, endY);
  } else {
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(endX, endY);
  }
  ctx.stroke();
  // bobber
  if (!G.fight && G.cast && G.cast.phase !== 'idle') {
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(G.cast.bobber.x, G.cast.bobber.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // splash rings if bite
  if (G.cast && G.cast.bite && G.cast.bite.active) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(G.cast.bobber.x, G.cast.bobber.y, 10 + i * 8 + (1.4 - G.cast.bite.timer) * 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('!', G.cast.bobber.x, G.cast.bobber.y - 14);
  }
}