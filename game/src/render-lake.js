import { FIELD } from './config.js';
import { BANDS } from './config.js';
import { PALETTE } from './config.js';
import { SPECIES, speciesById } from './species.js';

export function drawWater(ctx, G) {
  // sky band y58-190
  const grad = ctx.createLinearGradient(0, 58, 0, 190);
  grad.addColorStop(0, '#2a1b3d');
  grad.addColorStop(0.6, '#6b3a4a');
  grad.addColorStop(1, '#f28c5a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 58, FIELD.width, 132);
  // low sun
  ctx.fillStyle = '#ffd27f';
  ctx.beginPath();
  ctx.arc(980, 120, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,210,127,0.25)';
  ctx.beginPath();
  ctx.arc(980, 120, 70, 0, Math.PI * 2);
  ctx.fill();
  // distant treeline
  ctx.fillStyle = '#1a0f2a';
  for (let x = 0; x < FIELD.width; x += 30) {
    const h = 30 + (x * 13 % 40);
    ctx.fillRect(x, 190 - h, 28, h);
  }
  // dock planks at y~175
  ctx.fillStyle = PALETTE.dock;
  ctx.fillRect(0, 168, FIELD.width, 24);
  ctx.fillStyle = PALETTE.dockLight;
  for (let x = 0; x < FIELD.width; x += 36) ctx.fillRect(x + 3, 170, 30, 20);

  // water bands
  for (const b of BANDS) {
    const g = ctx.createLinearGradient(0, b.top, 0, b.bottom);
    g.addColorStop(0, b.water);
    g.addColorStop(1, b.water2);
    ctx.fillStyle = g;
    ctx.fillRect(0, b.top, FIELD.width, b.bottom - b.top);
    if (b.id === 0) {
      ctx.strokeStyle = 'rgba(255,255,200,0.10)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(80 + i * 170, b.top);
        ctx.lineTo(40 + i * 170, b.bottom);
        ctx.stroke();
      }
    }
    if (b.id === 1) {
      // reed stalks
      ctx.strokeStyle = '#1b3a2a';
      ctx.lineWidth = 3;
      for (let x = 18; x < FIELD.width; x += 46) {
        const h = 40 + (x % 25);
        ctx.beginPath();
        ctx.moveTo(x, b.bottom);
        ctx.lineTo(x + 4, b.bottom - h);
        ctx.stroke();
        ctx.fillStyle = '#2e5a3a';
        ctx.beginPath();
        ctx.ellipse(x + 4, b.bottom - h, 6, 12, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (b.id === 2) {
      // rock ledge
      ctx.fillStyle = '#050f1a';
      ctx.fillRect(0, b.bottom - 22, FIELD.width, 22);
      ctx.fillStyle = '#0a1a2a';
      for (let x = 0; x < FIELD.width; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, b.bottom - 22);
        ctx.lineTo(x + 30, b.bottom - 46);
        ctx.lineTo(x + 70, b.bottom - 30);
        ctx.lineTo(x + 90, b.bottom - 22);
        ctx.closePath();
        ctx.fill();
      }
      // glowing eyes
      ctx.fillStyle = '#9d7cff';
      for (let x = 100; x < FIELD.width; x += 210) {
        ctx.shadowColor = '#9d7cff'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(x, b.bottom - 40, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 14, b.bottom - 40, 4, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    // band label
    ctx.font = 'bold 14px system-ui';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.textAlign = 'left';
    ctx.fillText(b.name, 12, b.top + 18);
  }
  // current particles
  if (G.lake) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let i = 0; i < 14; i++) {
      const t = (performance.now() / 1000 + i * 0.35) % 5;
      const x = (i * 95 + t * 50 * (G.lake.current || 0.3)) % FIELD.width;
      const y = 110 + i * 40;
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function fishShape(ctx, sp, size, dir) {
  ctx.save();
  ctx.scale(dir, 1);
  const s = size;
  if (sp.shape === 'eel') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 30 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // dorsal fin
    ctx.beginPath();
    ctx.moveTo(-10*s, -7*s);
    ctx.lineTo(0, -14*s);
    ctx.lineTo(10*s, -7*s);
    ctx.fill();
  } else if (sp.shape === 'fat' || sp.shape === 'round') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 18 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (sp.shape === 'long' || sp.shape === 'lunker') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 28 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // dorsal
    ctx.beginPath();
    ctx.moveTo(-5*s, -9*s); ctx.lineTo(5*s, -16*s); ctx.lineTo(15*s, -9*s); ctx.fill();
  } else if (sp.shape === 'bass') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4*s, -11*s); ctx.lineTo(4*s, -18*s); ctx.lineTo(12*s, -11*s); ctx.fill();
  } else if (sp.shape === 'cat') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 24 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // whisker bumps
    ctx.fillRect(18*s, -2*s, 8*s, 2*s);
  } else if (sp.shape === 'eye') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 20 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (sp.shape === 'stone') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 20 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // bumps
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.arc(-6*s, -4*s, 4*s, 0, Math.PI*2); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, 0, 20 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // tail
  ctx.fillStyle = sp.color;
  ctx.beginPath();
  ctx.moveTo(-20 * s, 0);
  ctx.lineTo(-32 * s, -10 * s);
  ctx.lineTo(-32 * s, 10 * s);
  ctx.closePath();
  ctx.fill();
  // stripes for some
  if (sp.id === 'reed_perch' || sp.id === 'stonefish') {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo((-8 + i*6)*s, -10*s);
      ctx.lineTo((-8 + i*6)*s, 10*s);
      ctx.stroke();
    }
  }
  // eye
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(10 * s, -3 * s, 3.5 * (s>1.5?1.2:1), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(11 * s, -3 * s, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFish(ctx, G) {
  const lantern = G.upgrades && G.upgrades.lantern;
  for (const f of (G.lake ? G.lake.fish : [])) {
    if (f.hooked && G.fight) continue;
    const sp = speciesById(f.species);
    if (!sp) continue;
    let glow = false;
    if (sp.band === 2 && lantern) glow = true;
    ctx.save();
    ctx.translate(f.x, f.y);
    const dir = f.vx >= 0 ? 1 : -1;
    ctx.fillStyle = sp.color;
    if (glow) { ctx.shadowColor = sp.color; ctx.shadowBlur = 16; }
    fishShape(ctx, sp, f.size * 1.35, dir);
    ctx.shadowBlur = 0;
    ctx.restore();
  }
  // hooked fish
  if (G.fight && G.fight.fish) {
    const fish = G.fight.fish;
    const sp = speciesById(fish.species);
    const size = (fish.size || 1) * 3.2;
    ctx.save();
    ctx.translate(fish.x, fish.y);
    ctx.fillStyle = sp.color;
    ctx.shadowColor = sp.color; ctx.shadowBlur = 28;
    // thrash spray
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 8; i++) {
      const a = (performance.now()/200 + i) % (Math.PI*2);
      ctx.beginPath();
      ctx.arc(Math.cos(a)*40, Math.sin(a)*25, 3, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.fillStyle = sp.color;
    fishShape(ctx, sp, size, fish.runDir && fish.runDir.x < 0 ? -1 : 1);
    ctx.shadowBlur = 0;
    ctx.restore();
    // label
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(`${sp.name.toUpperCase()} ${ (sp.wMin + 1.2).toFixed(1)}kg`, fish.x, fish.y - 60);
    // run arrow
    const rd = fish.runDir || { x: 1, y: 0 };
    ctx.fillStyle = '#ffcc33';
    ctx.font = 'bold 40px system-ui';
    ctx.textAlign = 'center';
    let arrow = '→';
    if (rd.x < 0) arrow = '←';
    else if (rd.y > 0) arrow = '↓';
    ctx.fillText(arrow, fish.x + (rd.x >= 0 ? 70 : -70), fish.y - 10);
    // bubbles
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(fish.x - 40 + i*8, fish.y + 30 + (i%3)*6, 3, 0, Math.PI*2);
      ctx.fill();
    }
  }
}

export function drawFisher(ctx, G) {
  const fx = G.fisherX || 220;
  const tension = G.fight ? G.fight.tension : 0;
  const bend = tension * 22;
  const feetY = 175;
  // lantern post
  ctx.fillStyle = PALETTE.dockLight;
  ctx.fillRect(fx - 90, 120, 8, 55);
  ctx.fillStyle = '#ffd27f';
  ctx.shadowColor = '#ffd27f'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(fx - 86, 118, 6, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;
  // fisher (110px tall)
  ctx.fillStyle = PALETTE.fisher;
  ctx.fillRect(fx - 16, feetY - 78, 32, 52); // torso
  ctx.fillRect(fx - 12, feetY - 26, 12, 26); // left leg
  ctx.fillRect(fx + 0, feetY - 26, 12, 26); // right leg
  ctx.fillStyle = PALETTE.fisher;
  ctx.beginPath(); ctx.arc(fx, feetY - 92, 16, 0, Math.PI*2); ctx.fill(); // head
  // hat
  ctx.fillStyle = PALETTE.hat;
  ctx.fillRect(fx - 22, feetY - 108, 44, 12);
  ctx.fillRect(fx - 10, feetY - 118, 20, 12);
  // arm
  ctx.strokeStyle = PALETTE.fisher;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(fx + 14, feetY - 52);
  ctx.lineTo(fx + 44, feetY - 72 - bend);
  ctx.stroke();
  // rod
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fx + 40, feetY - 74 - bend);
  ctx.quadraticCurveTo(fx + 70, feetY - 96 - bend*1.5, fx + 110, feetY - 116 - bend*2);
  ctx.stroke();
}

export function drawLine(ctx, G) {
  const fx = G.fisherX || 220;
  const tension = G.fight ? G.fight.tension : 0;
  const tipX = fx + 110;
  const tipY = 59 - tension * 44;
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
  ctx.strokeStyle = tension > 0.8 ? '#ff4444' : '#f5f5f5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  if (G.cast && G.cast.phase === 'float' && !G.fight) {
    ctx.quadraticCurveTo((tipX + endX) / 2, Math.max(tipY, endY) + 20, endX, endY);
  } else {
    ctx.lineTo(endX, endY);
  }
  ctx.stroke();
  // bobber
  if (!G.fight && G.cast && G.cast.phase !== 'idle') {
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(G.cast.bobber.x, G.cast.bobber.y, 7, 0, Math.PI * 2);
    ctx.fill();
    // splash rings if bite
    if (G.cast.bite && G.cast.bite.active) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(G.cast.bobber.x, G.cast.bobber.y, 12 + i * 9 + (1.4 - G.cast.bite.timer) * 18, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 26px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('!', G.cast.bobber.x, G.cast.bobber.y - 16);
    }
  }
}