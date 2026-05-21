/** Drawing helpers & character art */

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawSky(ctx, w, h, time = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  g.addColorStop(0, '#5eb8f0');
  g.addColorStop(0.4, '#87d4ff');
  g.addColorStop(1, '#b8e8ff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h * 0.65);

  // Sun
  const sunX = w * 0.78 + Math.sin(time * 0.0003) * 8;
  const sunG = ctx.createRadialGradient(sunX, 70, 0, sunX, 70, 50);
  sunG.addColorStop(0, '#fff8c0');
  sunG.addColorStop(0.5, '#ffe060');
  sunG.addColorStop(1, 'rgba(255, 200, 60, 0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(sunX, 70, 50, 0, Math.PI * 2);
  ctx.fill();

  // Clouds
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 220 + time * 0.02) % (w + 120)) - 60;
    const cy = 40 + i * 18;
    drawCloud(ctx, cx, cy, 0.7 + i * 0.1);
  }
}

export function drawCloud(ctx, x, y, scale = 1) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(x, y, 18 * scale, 0, Math.PI * 2);
  ctx.arc(x + 22 * scale, y - 4, 22 * scale, 0, Math.PI * 2);
  ctx.arc(x + 48 * scale, y, 16 * scale, 0, Math.PI * 2);
  ctx.arc(x + 28 * scale, y + 6, 14 * scale, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWater(ctx, x, y, w, h, time = 0) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#3ab8e8');
  g.addColorStop(0.5, '#2a98d0');
  g.addColorStop(1, '#1a78b0');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const wy = y + 12 + i * (h / 6);
    ctx.beginPath();
    for (let wx = x; wx < x + w; wx += 8) {
      const wave = Math.sin((wx + time * 0.08) * 0.05 + i) * 4;
      if (wx === x) ctx.moveTo(wx, wy + wave);
      else ctx.lineTo(wx, wy + wave);
    }
    ctx.stroke();
  }
}

export function drawGrass(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#5ec850');
  g.addColorStop(0.3, '#48a838');
  g.addColorStop(1, '#388828');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function drawTree(ctx, x, y, scale = 1, sway = 0) {
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway * 0.02);

  // Trunk
  ctx.fillStyle = '#6a4030';
  roundRect(ctx, -8 * s, -10 * s, 16 * s, 35 * s, 4);
  ctx.fill();

  // Foliage layers
  const greens = ['#2d8838', '#3aa848', '#48c058'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.arc(0, -30 * s - i * 12, (28 - i * 4) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPalm(ctx, x, y, scale = 1) {
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a6040';
  ctx.fillRect(-5 * s, -5 * s, 10 * s, 50 * s);
  ctx.fillStyle = '#3a9848';
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2 - 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -35 * s, 35 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawMountain(ctx, x, y, w, h, color = '#7a90a8') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w * 0.5, y);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.42, y + h * 0.15);
  ctx.lineTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.58, y + h * 0.15);
  ctx.lineTo(x + w * 0.5, y + h * 0.35);
  ctx.closePath();
  ctx.fill();
}

export function drawShrine(ctx, x, y, glow = 0, scrollCount = 0) {
  const pulse = 0.5 + Math.sin(glow * 0.005) * 0.3;
  if (scrollCount >= 6) {
    ctx.shadowColor = '#ffe880';
    ctx.shadowBlur = 30 * pulse;
  }
  // Base platform
  ctx.fillStyle = '#c8b898';
  ctx.beginPath();
  ctx.ellipse(x, y + 20, 50, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pillars
  ctx.fillStyle = '#a89878';
  for (const px of [-35, 35]) {
    roundRect(ctx, x + px - 8, y - 40, 16, 55, 3);
    ctx.fill();
  }

  // Roof
  ctx.fillStyle = '#d85848';
  ctx.beginPath();
  ctx.moveTo(x - 55, y - 35);
  ctx.lineTo(x, y - 75);
  ctx.lineTo(x + 55, y - 35);
  ctx.closePath();
  ctx.fill();

  // Torii-style top bar
  ctx.fillStyle = '#8a3028';
  roundRect(ctx, x - 60, y - 78, 120, 10, 3);
  ctx.fill();

  // Scroll altar
  ctx.fillStyle = '#e8d8b0';
  roundRect(ctx, x - 25, y - 15, 50, 30, 5);
  ctx.fill();

  if (scrollCount >= 6) {
    ctx.font = '28px serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨', x, y + 2);
  }
  ctx.shadowBlur = 0;
}

export function drawScrollIcon(ctx, x, y, size = 24, earned = true) {
  ctx.save();
  ctx.translate(x, y);
  if (earned) {
    ctx.shadowColor = '#ffd860';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = earned ? '#f5e090' : '#4a4030';
  roundRect(ctx, -size * 0.35, -size * 0.5, size * 0.7, size, 4);
  ctx.fill();
  ctx.strokeStyle = earned ? '#c8a040' : '#3a3028';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (earned) {
    ctx.fillStyle = '#8a6020';
    ctx.fillRect(-size * 0.4, -size * 0.55, size * 0.15, size * 0.12);
    ctx.fillRect(size * 0.25, -size * 0.55, size * 0.15, size * 0.12);
    ctx.strokeStyle = '#a07030';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.15, -size * 0.2 + i * 8);
      ctx.lineTo(size * 0.15, -size * 0.2 + i * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Red Panda — main hero (NOT a cat) */
export function drawRedPanda(ctx, x, y, dir = 1, anim = 0, teamColor = '#e85d4a') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const bob = Math.sin(anim * 0.15) * 2;

  // Tail
  ctx.fillStyle = '#c84830';
  ctx.beginPath();
  ctx.ellipse(-18, bob + 4, 14, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a2820';
  ctx.beginPath();
  ctx.ellipse(-22, bob + 2, 8, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = '#d85840';
  ctx.beginPath();
  ctx.ellipse(0, bob + 8, 16, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Belly
  ctx.fillStyle = '#f0e0c8';
  ctx.beginPath();
  ctx.ellipse(2, bob + 10, 10, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#d85840';
  ctx.beginPath();
  ctx.arc(8, bob - 8, 14, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#c84830';
  for (const ex of [-6, 10]) {
    ctx.beginPath();
    ctx.moveTo(ex, bob - 18);
    ctx.lineTo(ex - 5, bob - 28);
    ctx.lineTo(ex + 4, bob - 20);
    ctx.closePath();
    ctx.fill();
  }

  // Face mask (white cheeks)
  ctx.fillStyle = '#f5e8d8';
  ctx.beginPath();
  ctx.ellipse(12, bob - 4, 10, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#1a1010';
  ctx.beginPath();
  ctx.arc(14, bob - 8, 3, 0, Math.PI * 2);
  ctx.arc(6, bob - 6, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(15, bob - 9, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = '#2a1818';
  ctx.beginPath();
  ctx.arc(16, bob - 2, 2, 0, Math.PI * 2);
  ctx.fill();

  // Team bandana
  ctx.fillStyle = teamColor;
  ctx.beginPath();
  ctx.moveTo(0, bob - 2);
  ctx.lineTo(20, bob + 2);
  ctx.lineTo(18, bob + 10);
  ctx.lineTo(-2, bob + 6);
  ctx.closePath();
  ctx.fill();

  // Legs
  const legOff = Math.sin(anim * 0.2) * 3;
  ctx.fillStyle = '#b04030';
  ctx.fillRect(-6, bob + 18 + legOff, 6, 8);
  ctx.fillRect(4, bob + 18 - legOff, 6, 8);

  ctx.restore();
}

export function drawTeamAnimal(ctx, x, y, animal, color, scale = 1.2, bounce = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bounce) * 4);
  ctx.scale(scale, scale);

  switch (animal) {
    case 'fox':
      drawFox(ctx, color);
      break;
    case 'penguin':
      drawPenguin(ctx, color);
      break;
    case 'frog':
      drawFrog(ctx, color);
      break;
    case 'owl':
      drawOwl(ctx, color);
      break;
    default:
      break;
  }
  ctx.restore();
}

function drawFox(ctx, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 5, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5e8';
  ctx.beginPath();
  ctx.ellipse(4, 8, 10, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, -12);
  ctx.lineTo(-18, -28);
  ctx.lineTo(-4, -16);
  ctx.moveTo(12, -12);
  ctx.lineTo(18, -28);
  ctx.lineTo(4, -16);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(14, -18);
  ctx.lineTo(28, -8);
  ctx.lineTo(16, -10);
  ctx.fill();
  ctx.fillStyle = '#1a1010';
  ctx.beginPath();
  ctx.arc(8, -4, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawPenguin(ctx, color) {
  ctx.fillStyle = '#1a2838';
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath();
  ctx.ellipse(0, 8, 11, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-22, 14);
  ctx.lineTo(-8, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(22, 14);
  ctx.lineTo(8, 8);
  ctx.fill();
  ctx.fillStyle = '#e8a030';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(6, -6);
  ctx.lineTo(-6, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1010';
  ctx.beginPath();
  ctx.arc(-5, -8, 2.5, 0, Math.PI * 2);
  ctx.arc(5, -8, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawFrog(ctx, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 8, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8f0c0';
  ctx.beginPath();
  ctx.ellipse(0, 12, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-14, -10, 10, 0, Math.PI * 2);
  ctx.arc(14, -10, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-14, -10, 5, 0, Math.PI * 2);
  ctx.arc(14, -10, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1010';
  ctx.beginPath();
  ctx.arc(-14, -10, 2.5, 0, Math.PI * 2);
  ctx.arc(14, -10, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e87860';
  ctx.beginPath();
  ctx.arc(0, 2, 4, 0, Math.PI);
  ctx.fill();
}

function drawOwl(ctx, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 4, 18, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e8c8';
  ctx.beginPath();
  ctx.ellipse(0, 8, 12, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-8, -4, 9, 0, Math.PI * 2);
  ctx.arc(8, -4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1010';
  ctx.beginPath();
  ctx.arc(-8, -4, 4, 0, Math.PI * 2);
  ctx.arc(8, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a040';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(4, 8);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-16, -14);
  ctx.lineTo(-10, -24);
  ctx.lineTo(-6, -14);
  ctx.moveTo(16, -14);
  ctx.lineTo(10, -24);
  ctx.lineTo(6, -14);
  ctx.fill();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function spawnParticles(particles, x, y, count, color) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6 - 2,
      size: 2 + Math.random() * 4,
      life: 1,
      color,
    });
  }
}

export function updateParticles(particles) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.life -= 0.025;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function drawTextBox(ctx, text, x, y, w, teamColor) {
  ctx.fillStyle = 'rgba(10, 20, 40, 0.88)';
  roundRect(ctx, x, y, w, 48, 10);
  ctx.fill();
  ctx.strokeStyle = teamColor;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '600 16px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 30);
}
