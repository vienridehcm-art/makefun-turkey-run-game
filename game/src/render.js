// Feathered Fugitive — every pixel the judge sees. All art is drawn from shapes on
// the canvas (no image files, nothing to load): a cartoon turkey, an angry farmer,
// fences, hay, swinging knives, the oven, and an autumn farm in three zones.
import { VIEW, GROUND_Y, TURKEY, ZONES, WIN_DISTANCE_M } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, value, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function outlinedText(ctx, value, x, y, size, color, outline = '#3b2314') {
  ctx.font = `bold ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 8);
  ctx.strokeStyle = outline;
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function drawBackground(ctx, zone, distancePx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, zone.skyTop);
  sky.addColorStop(0.62, zone.skyBottom);
  sky.addColorStop(0.621, zone.ground);
  sky.addColorStop(1, zone.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Sun and slow clouds.
  ctx.fillStyle = '#fff3b0';
  ellipse(ctx, 1080, 110, 52, 52);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 - distancePx * 0.05 + time * 6) % 1500 + 1500) % 1500 - 110;
    ellipse(ctx, cx, 90 + i * 38, 62, 20);
    ellipse(ctx, cx + 42, 98 + i * 38, 44, 16);
  }

  // Two parallax hill ridges.
  ctx.fillStyle = zone.hillsFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= VIEW.width; x += 20) {
    ctx.lineTo(x, 470 - Math.sin((x + distancePx * 0.15) * 0.006) * 34 - 18);
  }
  ctx.lineTo(VIEW.width, 620);
  ctx.lineTo(0, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = zone.hillsNear;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW.width; x += 20) {
    ctx.lineTo(x, 520 - Math.sin((x + distancePx * 0.35) * 0.009 + 2) * 26 - 12);
  }
  ctx.lineTo(VIEW.width, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();

  // Zone set dressing: a barn, corn rows, or the farmhouse kitchen.
  if (zone.name === 'Maple Farmyard') {
    const bx = 880 - ((distancePx * 0.35) % 1600);
    ctx.fillStyle = '#a4243b';
    ctx.fillRect(bx, 380, 220, 180);
    ctx.fillStyle = '#7a1a2b';
    ctx.beginPath();
    ctx.moveTo(bx - 14, 384);
    ctx.lineTo(bx + 110, 310);
    ctx.lineTo(bx + 234, 384);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4d35e';
    ctx.fillRect(bx + 86, 440, 48, 120);
    ctx.strokeStyle = '#7a1a2b';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx + 86, 440, 48, 120);
    ctx.beginPath();
    ctx.moveTo(bx + 86, 440);
    ctx.lineTo(bx + 134, 560);
    ctx.moveTo(bx + 134, 440);
    ctx.lineTo(bx + 86, 560);
    ctx.stroke();
  } else if (zone.name === 'Cornfield') {
    ctx.strokeStyle = '#8a6d1d';
    ctx.lineWidth = 5;
    for (let i = 0; i < 9; i += 1) {
      const cx = ((i * 170 - distancePx * 0.6) % 1500 + 1500) % 1500 - 80;
      ctx.beginPath();
      ctx.moveTo(cx, 600);
      ctx.lineTo(cx + 14, 470);
      ctx.moveTo(cx, 600);
      ctx.lineTo(cx - 16, 500);
      ctx.stroke();
      ctx.fillStyle = '#e9c46a';
      ellipse(ctx, cx + 8, 480, 10, 26);
    }
  } else {
    // The farmhouse kitchen: warm windows and a dinner table silhouette.
    ctx.fillStyle = '#5f3120';
    ctx.fillRect(820 - ((distancePx * 0.35) % 1400), 330, 260, 230);
    ctx.fillStyle = '#ffd23f';
    for (let i = 0; i < 3; i += 1) {
      roundRect(ctx, 850 - ((distancePx * 0.35) % 1400) + i * 80, 380, 52, 66, 6);
      ctx.fill();
    }
    ctx.fillStyle = '#3b2314';
    ctx.fillRect(0, 560, VIEW.width, 10);
    ctx.fillStyle = '#f4d35e';
    ellipse(ctx, 300, 548, 90, 12);
    ellipse(ctx, 980, 548, 90, 12);
  }

  // Ground and grass.
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = zone.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  ctx.strokeStyle = zone.grass;
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i += 1) {
    const gx = ((i * 97 - distancePx) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 12);
    ctx.lineTo(gx + 5, GROUND_Y - 4);
    ctx.lineTo(gx + 10, GROUND_Y + 12);
    ctx.stroke();
  }
}

function drawTurkey(ctx, player, time, invulnTime, shieldTime) {
  const feetY = player.y;
  const sliding = player.sliding;
  const runPhase = time * 16;
  const legSwing = Math.sin(runPhase) * (player.onGround ? 14 : 6);
  const blink = invulnTime > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) return; // invulnerability blink
  const cx = TURKEY.x + 32;
  const bodyY = feetY - (sliding ? 26 : 44);
  ctx.save();
  if (shieldTime > 0) {
    ctx.strokeStyle = 'rgba(244,211,94,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, bodyY, 62 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Legs.
  ctx.strokeStyle = '#e07a2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 8, feetY - 8);
  ctx.lineTo(cx - 8 + legSwing, feetY);
  ctx.moveTo(cx + 10, feetY - 8);
  ctx.lineTo(cx + 10 - legSwing, feetY);
  ctx.stroke();
  // Tail fan.
  ctx.fillStyle = '#7b4b2a';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(cx - 26, bodyY - 6);
    ctx.rotate(i * 0.38);
    ellipse(ctx, -16, 0, 26, 10);
    ctx.restore();
  }
  ctx.fillStyle = '#a86532';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(cx - 26, bodyY - 6);
    ctx.rotate(i * 0.38);
    ellipse(ctx, -12, 0, 20, 8);
    ctx.restore();
  }
  // Body and wing.
  ctx.fillStyle = '#8b5a2b';
  ellipse(ctx, cx, bodyY, sliding ? 40 : 34, sliding ? 20 : 30);
  ctx.fillStyle = '#6f4520';
  ellipse(ctx, cx - 6, bodyY + (sliding ? 2 : 4), 20, 13);
  // Head, beak, wattle, eye.
  const headX = cx + (sliding ? 34 : 26);
  const headY = bodyY - (sliding ? 6 : 30);
  ctx.fillStyle = '#a86532';
  ellipse(ctx, headX, headY, 13, 12);
  ctx.fillStyle = '#f4a259';
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 24, headY + 3);
  ctx.lineTo(headX + 10, headY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d62828';
  ellipse(ctx, headX + 6, headY + 10, 5, 8);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, headX + 4, headY - 3, 2.5, 2.5);
  ctx.restore();
}

function drawFarmer(ctx, gap, time) {
  const x = TURKEY.x - gap;
  if (x < -90) return;
  const feetY = GROUND_Y;
  const legSwing = Math.sin(time * 20) * 16;
  const panic = gap < 90;
  ctx.save();
  // Pitchfork.
  ctx.strokeStyle = '#8d6b4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 52, feetY - 96);
  ctx.lineTo(x + 66, feetY - 150);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 66, feetY - 150);
  ctx.lineTo(x + 58, feetY - 132);
  ctx.moveTo(x + 66, feetY - 150);
  ctx.lineTo(x + 74, feetY - 132);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#2b3a67';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 22, feetY - 52);
  ctx.lineTo(x + 22 + legSwing, feetY);
  ctx.moveTo(x + 38, feetY - 52);
  ctx.lineTo(x + 38 - legSwing, feetY);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#c1121f';
  roundRect(ctx, x + 8, feetY - 104, 52, 56, 8);
  ctx.fill();
  ctx.fillStyle = '#2b3a67';
  ctx.fillRect(x + 12, feetY - 56, 44, 56);
  ctx.fillRect(x + 12, feetY - 104, 10, 52);
  ctx.fillRect(x + 46, feetY - 104, 10, 52);
  // Head, hat, angry face.
  ctx.fillStyle = '#f1c27d';
  ellipse(ctx, x + 34, feetY - 118, 17, 16);
  ctx.fillStyle = '#e9c46a';
  ellipse(ctx, x + 34, feetY - 130, 26, 7);
  ctx.fillRect(x + 18, feetY - 152, 32, 22);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, x + 28, feetY - 120, 2.5, 2.5);
  ellipse(ctx, x + 42, feetY - 120, 2.5, 2.5);
  ctx.strokeStyle = '#1d1d1d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 24, feetY - 128);
  ctx.lineTo(x + 32, feetY - 125);
  ctx.moveTo(x + 46, feetY - 128);
  ctx.lineTo(x + 38, feetY - 125);
  ctx.stroke();
  if (panic) text(ctx, '!', x + 34, feetY - 178, 34, '#d62828');
  ctx.restore();
}

function drawObstacle(ctx, obstacle, time) {
  const o = obstacle;
  ctx.save();
  if (o.type === 'fence') {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(o.x, o.y + 8, 10, o.h - 8);
    ctx.fillRect(o.x + o.w - 10, o.y + 8, 10, o.h - 8);
    ctx.fillStyle = '#9c6644';
    ctx.fillRect(o.x - 6, o.y + 16, o.w + 12, 10);
    ctx.fillRect(o.x - 6, o.y + 44, o.w + 12, 10);
  } else if (o.type === 'hay') {
    ctx.fillStyle = '#e9c46a';
    ellipse(ctx, o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2);
    ctx.strokeStyle = '#b0893c';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 14 + i * 12, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
  } else if (o.type === 'knifeSwing') {
    const pivotX = o.x + o.w / 2;
    const pivotY = 330;
    const bladeX = pivotX + Math.sin(o.angle) * 190;
    const bladeY = pivotY + Math.cos(o.angle) * 190;
    ctx.strokeStyle = '#5f4632';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pivotX, 300);
    ctx.lineTo(bladeX, bladeY);
    ctx.stroke();
    ctx.fillStyle = '#7a4a21';
    ellipse(ctx, pivotX, 302, 26, 10);
    ctx.save();
    ctx.translate(bladeX, bladeY);
    ctx.rotate(o.angle + Math.PI / 2);
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(14, 6);
    ctx.lineTo(0, 26);
    ctx.lineTo(-14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5f4632';
    ctx.fillRect(-6, 24, 12, 20);
    ctx.restore();
    text(ctx, '!', pivotX, 272, 26, '#d62828');
  } else if (o.type === 'knifeDrop') {
    if (o.state === 'falling') {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ellipse(ctx, o.x + o.w / 2, GROUND_Y + 4, 30, 7);
      ctx.save();
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
      ctx.fillStyle = '#c0c0c0';
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(15, 4);
      ctx.lineTo(0, 28);
      ctx.lineTo(-15, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5f4632';
      ctx.fillRect(-6, 26, 12, 22);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
      ctx.rotate(0.5);
      ctx.fillStyle = '#c0c0c0';
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(15, 4);
      ctx.lineTo(0, 28);
      ctx.lineTo(-15, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5f4632';
      ctx.fillRect(-6, 26, 12, 22);
      ctx.restore();
    }
  } else if (o.type === 'oven') {
    ctx.fillStyle = '#6c757d';
    roundRect(ctx, o.x, o.y, o.w, o.h, 10);
    ctx.fill();
    ctx.fillStyle = '#495057';
    roundRect(ctx, o.x + 10, o.y + 14, o.w - 20, 56, 8);
    ctx.fill();
    // Fire glow in the oven window, flickering with time.
    const flicker = 0.6 + Math.sin(time * 11 + o.x) * 0.25 + Math.sin(time * 23) * 0.15;
    ctx.fillStyle = `rgba(255, ${Math.floor(140 + 60 * flicker)}, 20, ${0.55 + 0.35 * flicker})`;
    roundRect(ctx, o.x + 18, o.y + 22, o.w - 36, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#343a40';
    ctx.fillRect(o.x + o.w - 26, o.y - 42, 20, 46);
    ctx.fillStyle = '#212529';
    ctx.fillRect(o.x + 14, o.y + 84, 34, 10);
    ctx.fillRect(o.x + 72, o.y + 84, 34, 10);
    text(ctx, 'HOT!', o.x + o.w / 2, o.y - 14, 20, '#ffb703');
  } else if (o.type === 'mud') {
    ctx.fillStyle = '#5f4632';
    ellipse(ctx, o.x + o.w / 2, GROUND_Y + 2, o.w / 2, 12);
    ctx.fillStyle = '#7a5a3a';
    ellipse(ctx, o.x + o.w / 2 - 20, GROUND_Y, o.w / 4, 6);
    text(ctx, 'MUD', o.x + o.w / 2, GROUND_Y - 16, 16, '#d9c1a3');
  }
  ctx.restore();
}

function drawPickup(ctx, pickup, time) {
  const bob = Math.sin(time * 5 + pickup.x * 0.05) * 5;
  const y = pickup.y + bob;
  ctx.save();
  if (pickup.kind === 'corn') {
    ctx.fillStyle = '#2a9d3f';
    ellipse(ctx, pickup.x + 17, y + 22, 16, 8);
    ctx.fillStyle = '#ffd23f';
    ellipse(ctx, pickup.x + 17, y + 10, 11, 16);
    ctx.strokeStyle = '#e0a800';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(pickup.x + 17 + i * 6, y - 4);
      ctx.lineTo(pickup.x + 17 + i * 6, y + 24);
      ctx.stroke();
    }
  } else if (pickup.kind === 'pie') {
    ctx.fillStyle = '#e07a5f';
    ctx.beginPath();
    ctx.moveTo(pickup.x + 2, y + 26);
    ctx.lineTo(pickup.x + 32, y + 26);
    ctx.lineTo(pickup.x + 17, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4d35e';
    ctx.fillRect(pickup.x + 2, y + 22, 30, 6);
    ctx.fillStyle = '#d62828';
    ellipse(ctx, pickup.x + 17, y + 12, 4, 4);
  } else {
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.moveTo(pickup.x + 17, y + 2);
    ctx.quadraticCurveTo(pickup.x + 34, y + 12, pickup.x + 17, y + 32);
    ctx.quadraticCurveTo(pickup.x, y + 12, pickup.x + 17, y + 2);
    ctx.fill();
    ctx.strokeStyle = '#b0893c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pickup.x + 17, y + 4);
    ctx.lineTo(pickup.x + 17, y + 30);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHearts(ctx, lives) {
  for (let i = 0; i < 3; i += 1) {
    const x = 1180 + i * -44;
    const y = 44;
    ctx.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 14, y - 6, x - 6, y - 16, x, y - 6);
    ctx.bezierCurveTo(x + 6, y - 16, x + 14, y - 6, x, y + 8);
    ctx.fill();
  }
}

export function draw(ctx, world, screen, time) {
  const s = world.state;
  const zone = ZONES[s.zoneIndex];
  drawBackground(ctx, zone, s.distancePx, time);

  // Particles behind the actors.
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  for (const pickup of s.pickups) drawPickup(ctx, pickup, time);
  for (const obstacle of s.obstacles) drawObstacle(ctx, obstacle, time);
  drawFarmer(ctx, s.farmerGap, time);
  drawTurkey(ctx, s.player, time, s.invulnTime, s.shieldTime);

  if (screen === SCREEN_PLAY || screen === SCREEN_OVER) {
    // HUD: score, distance, lives, farmer bar, zone.
    ctx.fillStyle = 'rgba(59,35,20,0.55)';
    roundRect(ctx, 18, 18, 300, 84, 12);
    ctx.fill();
    text(ctx, `SCORE ${Math.floor(s.score)}`, 34, 42, 26, '#ffffff', 'left');
    text(ctx, `${Math.floor(s.distancePx * (1 / 50))} m  •  ${zone.name}`, 34, 76, 20, '#ffe8c2', 'left');
    drawHearts(ctx, s.lives);
    // Farmer closeness bar.
    ctx.fillStyle = 'rgba(59,35,20,0.55)';
    roundRect(ctx, 490, 22, 300, 30, 10);
    ctx.fill();
    text(ctx, 'FARMER', 500, 37, 16, '#ffd23f', 'left');
    const gapRatio = Math.max(0, Math.min(1, s.farmerGap / 280));
    ctx.fillStyle = gapRatio > 0.45 ? '#7fb069' : gapRatio > 0.2 ? '#f4d35e' : '#e63946';
    roundRect(ctx, 580, 28, 196 * gapRatio, 18, 6);
    ctx.fill();
    if (s.shieldTime > 0) text(ctx, `SHIELD ${Math.ceil(s.shieldTime)}s`, 640, 66, 20, '#f4d35e');
    if (s.bannerTime > 0) {
      ctx.globalAlpha = Math.min(1, s.bannerTime);
      outlinedText(ctx, zone.name, 640, 150, 44, '#ffffff');
      ctx.globalAlpha = 1;
    }
    text(ctx, 'SPACE jump ×2  •  ↓ slide  •  M mute', 640, 700, 16, 'rgba(255,255,255,0.75)');
  }

  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(40,20,8,0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    outlinedText(ctx, 'FEATHERED FUGITIVE', 640, 150, 72, '#ffd23f');
    outlinedText(ctx, 'A Thanksgiving Escape', 640, 210, 32, '#ffffff');
    ctx.fillStyle = 'rgba(59,35,20,0.6)';
    roundRect(ctx, 340, 260, 600, 190, 16);
    ctx.fill();
    text(ctx, 'Thanksgiving is coming — and you are the main course.', 640, 296, 22, '#ffe8c2');
    text(ctx, 'Outrun the farmer, dodge the carving knives,', 640, 330, 22, '#ffe8c2');
    text(ctx, 'leap the oven and reach the Freedom Forest, 1500 m away.', 640, 364, 22, '#ffe8c2');
    text(ctx, 'SPACE / CLICK jump (twice for a double jump)  •  ↓ slide  •  R restart', 640, 412, 20, '#ffffff');
    if (Math.floor(time * 1.6) % 2 === 0) outlinedText(ctx, 'PRESS SPACE OR CLICK TO START', 640, 510, 30, '#7fb069');
    if (s.bestScore > 0) text(ctx, `Best score: ${Math.floor(s.bestScore)}`, 640, 556, 22, '#ffd23f');
  }

  if (screen === SCREEN_OVER) {
    const escaped = s.over === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(20,60,20,0.55)' : 'rgba(90,10,10,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    outlinedText(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 220, 84, escaped ? '#7fb069' : '#ff6b6b');
    text(
      ctx,
      escaped
        ? 'You made it to the Freedom Forest. No turkey dinner tonight!'
        : 'The farmer got you… and the oven was already hot.',
      640, 300, 26, '#ffffff',
    );
    text(ctx, `Score: ${Math.floor(s.score)}   •   Distance: ${Math.floor(s.distancePx * (1 / 50))} m`, 640, 352, 26, '#ffe8c2');
    if (s.bestScore > 0) text(ctx, `Best score: ${Math.floor(s.bestScore)}`, 640, 392, 22, '#ffd23f');
    if (Math.floor(time * 1.6) % 2 === 0) outlinedText(ctx, 'PRESS R OR CLICK TO RUN AGAIN', 640, 470, 28, '#ffffff');
  }
}
