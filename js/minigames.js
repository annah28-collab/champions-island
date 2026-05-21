import { W, H, SCROLL_NAMES } from './constants.js';
import {
  drawSky,
  drawGrass,
  drawWater,
  drawRedPanda,
  drawTextBox,
  roundRect,
  spawnParticles,
  updateParticles,
  drawParticles,
} from './graphics.js';
import { isDown, anyDown, clearKeys } from './input.js';

export function createMinigame(id) {
  const base = { id, particles: [], won: false, lost: false, timer: 0, message: '' };
  switch (id) {
    case 'sprint':
      return { ...base, playerX: 80, lane: 1, progress: 0, obstacles: spawnObstacles(8), speed: 4 };
    case 'swim':
      return { ...base, playerX: W / 2, playerY: H / 2, rocks: spawnRocks(12), scrollSpeed: 2 };
    case 'climb':
      return { ...base, playerY: H - 80, hold: false, stamina: 100, rocks: 0, target: 8 };
    case 'archery':
      return { ...base, angle: -0.5, power: 0, powerDir: 1, arrows: 5, targets: spawnTargets(5), hits: 0 };
    case 'balance':
      return { ...base, pos: 0, vel: 0, time: 0, goal: 12 };
    case 'memory':
      return { ...base, sequence: [], playerSeq: [], phase: 'show', colors: ['#e85d4a', '#3d9ee8', '#4cb86a', '#e8c84a'], round: 1, showing: 0 };
    default:
      return base;
  }
}

function spawnObstacles(n) {
  return Array.from({ length: n }, (_, i) => ({
    x: 200 + i * 90 + Math.random() * 40,
    lane: Math.floor(Math.random() * 3),
  }));
}

function spawnRocks(n) {
  return Array.from({ length: n }, (_, i) => ({
    x: W + i * 80,
    y: 120 + Math.random() * (H - 240),
    r: 18 + Math.random() * 12,
  }));
}

function spawnTargets(n) {
  return Array.from({ length: n }, (_, i) => ({
    x: 200 + i * 140,
    y: 120 + Math.random() * 200,
    r: 22,
    hit: false,
  }));
}

export function updateMinigame(mg, game, dt) {
  mg.timer += dt;
  updateParticles(mg.particles);

  if (mg.won || mg.lost) {
    if (isDown('Space') || isDown('Enter')) return mg.won ? 'win' : 'lose';
    return null;
  }

  switch (mg.id) {
    case 'sprint':
      return updateSprint(mg, dt);
    case 'swim':
      return updateSwim(mg, dt);
    case 'climb':
      return updateClimb(mg, dt);
    case 'archery':
      return updateArchery(mg, dt);
    case 'balance':
      return updateBalance(mg, dt);
    case 'memory':
      return updateMemory(mg, dt);
  }
  return null;
}

function updateSprint(mg, dt) {
  if (anyDown('KeyD', 'ArrowRight')) mg.playerX += mg.speed;
  if (anyDown('KeyW', 'ArrowUp') && mg.lane > 0) mg.lane--;
  if (anyDown('KeyS', 'ArrowDown') && mg.lane < 2) mg.lane++;

  mg.progress = (mg.playerX - 80) / (W - 160);
  for (const o of mg.obstacles) {
    o.x -= 2.5;
    if (o.x < -30) {
      o.x = W + 30 + Math.random() * 100;
      o.lane = Math.floor(Math.random() * 3);
    }
    if (Math.abs(mg.playerX - o.x) < 28 && mg.lane === o.lane) {
      mg.lost = true;
      mg.message = 'You tripped! Try again.';
      return null;
    }
  }
  if (mg.playerX >= W - 100) {
    mg.won = true;
    mg.message = 'You won the Wind Sprint!';
    spawnParticles(mg.particles, W - 80, H / 2, 30, '#ffd060');
  }
  return null;
}

function updateSwim(mg, dt) {
  const spd = 4;
  if (anyDown('KeyW', 'ArrowUp')) mg.playerY -= spd;
  if (anyDown('KeyS', 'ArrowDown')) mg.playerY += spd;
  if (anyDown('KeyA', 'ArrowLeft')) mg.playerX -= spd;
  if (anyDown('KeyD', 'ArrowRight')) mg.playerX += spd;
  mg.playerX = Math.max(60, Math.min(W - 60, mg.playerX));
  mg.playerY = Math.max(80, Math.min(H - 80, mg.playerY));

  for (const r of mg.rocks) {
    r.x -= mg.scrollSpeed + dt * 0.05;
    if (r.x < -40) {
      r.x = W + 40;
      r.y = 100 + Math.random() * (H - 200);
    }
    const dist = Math.hypot(mg.playerX - r.x, mg.playerY - r.y);
    if (dist < r.r + 16) {
      mg.lost = true;
      mg.message = 'Bonked a coral! Try again.';
      return null;
    }
  }

  mg.progress = (mg.timer / 1000) / 25;
  if (mg.timer > 25000) {
    mg.won = true;
    mg.message = 'You crossed the reef!';
    spawnParticles(mg.particles, mg.playerX, mg.playerY, 30, '#4ad4ff');
  }
  return null;
}

function updateClimb(mg, dt) {
  if (isDown('Space')) {
    if (mg.stamina > 0) {
      mg.playerY -= 2.5;
      mg.stamina -= 0.8;
      mg.hold = true;
    }
  } else {
    mg.playerY += 1.2;
    mg.stamina = Math.min(100, mg.stamina + 0.5);
    mg.hold = false;
  }
  mg.playerY = Math.max(60, Math.min(H - 60, mg.playerY));

  if (mg.playerY <= 80) {
    mg.rocks++;
    mg.playerY = H - 80;
    mg.stamina = 100;
    spawnParticles(mg.particles, W / 2, 80, 15, '#a08060');
    if (mg.rocks >= mg.target) {
      mg.won = true;
      mg.message = 'You reached the summit!';
    }
  }
  if (mg.playerY >= H - 65 && !mg.hold) {
    // on ground, ok
  }
  if (mg.stamina <= 0 && mg.playerY < H - 100) {
    // sliding down faster when exhausted
    mg.playerY += 2;
  }
  return null;
}

function updateArchery(mg, dt) {
  mg.power += mg.powerDir * 0.03;
  if (mg.power >= 1) { mg.power = 1; mg.powerDir = -1; }
  if (mg.power <= 0) { mg.power = 0; mg.powerDir = 1; }
  if (anyDown('KeyA', 'ArrowLeft')) mg.angle -= 0.02;
  if (anyDown('KeyD', 'ArrowRight')) mg.angle += 0.02;
  mg.angle = Math.max(-1.2, Math.min(0.2, mg.angle));

  if (isDown('Space') && !mg._shot) {
    mg._shot = true;
    const px = 100;
    const py = H - 60;
    const pwr = mg.power;
    const ax = px + Math.cos(mg.angle) * 400 * pwr;
    const ay = py + Math.sin(mg.angle) * 400 * pwr;
    for (const t of mg.targets) {
      if (!t.hit && Math.hypot(ax - t.x, ay - t.y) < t.r + 10) {
        t.hit = true;
        mg.hits++;
        spawnParticles(mg.particles, t.x, t.y, 12, '#6ab84a');
      }
    }
    mg.arrows--;
    setTimeout(() => { mg._shot = false; }, 300);
  }
  if (!isDown('Space')) mg._shot = false;

  if (mg.hits >= 3) {
    mg.won = true;
    mg.message = 'Bullseye champion!';
    spawnParticles(mg.particles, W / 2, H / 2, 25, '#6ab84a');
  }
  if (mg.arrows <= 0 && mg.hits < 3) {
    mg.lost = true;
    mg.message = 'Out of arrows! Hit 3 targets.';
  }
  return null;
}

function updateBalance(mg, dt) {
  mg.vel += (Math.random() - 0.5) * 0.15;
  if (anyDown('KeyA', 'ArrowLeft')) mg.vel -= 0.25;
  if (anyDown('KeyD', 'ArrowRight')) mg.vel += 0.25;
  mg.pos += mg.vel;
  mg.vel *= 0.92;
  mg.time += dt / 1000;

  if (Math.abs(mg.pos) > 1) {
    mg.lost = true;
    mg.message = 'You fell off the beam!';
    return null;
  }
  if (mg.time >= mg.goal) {
    mg.won = true;
    mg.message = 'Perfect balance!';
    spawnParticles(mg.particles, W / 2, H / 2, 30, '#e878c8');
  }
  return null;
}

function updateMemory(mg, dt) {
  if (mg.phase === 'show') {
    mg.showTimer = (mg.showTimer || 0) + dt;
    if (mg.showTimer > 700) {
      mg.showTimer = 0;
      mg.showing++;
      if (mg.showing >= mg.sequence.length) {
        mg.phase = 'input';
        mg.showing = 0;
        mg.message = 'Repeat the pattern! (1-4 keys)';
      }
    }
  } else if (mg.phase === 'input') {
    for (let k = 0; k < 4; k++) {
      if (isDown(`Digit${k + 1}`) && !mg._keyLock) {
        mg._keyLock = true;
        mg.playerSeq.push(k);
        spawnParticles(mg.particles, 200 + k * 140, H / 2, 8, mg.colors[k]);
        if (mg.playerSeq[mg.playerSeq.length - 1] !== mg.sequence[mg.playerSeq.length - 1]) {
          mg.lost = true;
          mg.message = 'Wrong crystal!';
          clearKeys();
        } else if (mg.playerSeq.length === mg.sequence.length) {
          mg.round++;
          if (mg.round > 4) {
            mg.won = true;
            mg.message = 'Crystal memory mastered!';
          } else {
            mg.sequence.push(Math.floor(Math.random() * 4));
            mg.playerSeq = [];
            mg.phase = 'show';
            mg.showing = 0;
            mg.message = `Round ${mg.round}! Watch...`;
          }
        }
        setTimeout(() => { mg._keyLock = false; }, 200);
      }
    }
    if (!anyDown('Digit1', 'Digit2', 'Digit3', 'Digit4')) mg._keyLock = false;
  }
  return null;
}

export function initMemorySequence(mg) {
  mg.sequence = [Math.floor(Math.random() * 4)];
  mg.phase = 'show';
  mg.showing = 0;
  mg.message = 'Watch the crystals light up...';
}

export function drawMinigame(ctx, mg, game, time) {
  const teamColor = game.team?.color ?? '#e85d4a';

  switch (mg.id) {
    case 'sprint':
      drawSprint(ctx, mg, teamColor, time);
      break;
    case 'swim':
      drawSwim(ctx, mg, teamColor, time);
      break;
    case 'climb':
      drawClimb(ctx, mg, teamColor, time);
      break;
    case 'archery':
      drawArchery(ctx, mg, teamColor);
      break;
    case 'balance':
      drawBalance(ctx, mg, teamColor, time);
      break;
    case 'memory':
      drawMemory(ctx, mg, teamColor, time);
      break;
  }

  drawParticles(ctx, mg.particles);

  if (mg.won || mg.lost) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, W, H);
    drawTextBox(ctx, mg.message, W / 2 - 180, H / 2 - 60, 360, teamColor);
    drawTextBox(
      ctx,
      mg.won ? 'Press SPACE — Claim Scroll!' : 'Press SPACE — Try Again',
      W / 2 - 160,
      H / 2,
      320,
      teamColor,
    );
  }

  drawMinigameHUD(ctx, mg, game);
}

function drawMinigameHUD(ctx, mg, game) {
  ctx.fillStyle = 'rgba(10,22,40,0.7)';
  roundRect(ctx, 12, 12, 280, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 16px Fredoka, sans-serif';
  ctx.textAlign = 'left';
  const names = {
    sprint: '🏃 Wind Sprint',
    swim: '🌊 Coral Crossing',
    climb: '⛰️ Peak Path',
    archery: '🏹 Bamboo Bow',
    balance: '🪷 Lotus Balance',
    memory: '💎 Crystal Recall',
  };
  ctx.fillText(names[mg.id] || mg.id, 24, 38);
}

function drawSprint(ctx, mg, teamColor, time) {
  drawSky(ctx, W, H, time);
  drawGrass(ctx, 0, H / 2 - 60, W, 120);
  ctx.fillStyle = '#c8b888';
  ctx.fillRect(0, H / 2 - 8, W, 16);

  for (const o of mg.obstacles) {
    const ly = [H / 2 - 40, H / 2, H / 2 + 40][o.lane];
    ctx.fillStyle = '#8a5030';
    roundRect(ctx, o.x - 12, ly - 18, 24, 36, 4);
    ctx.fill();
  }

  const laneY = [H / 2 - 40, H / 2, H / 2 + 40][mg.lane];
  drawRedPanda(ctx, mg.playerX, laneY, 1, time * 0.01, teamColor);

  // Finish banner
  ctx.fillStyle = '#e85d4a';
  ctx.fillRect(W - 80, H / 2 - 50, 8, 100);
  ctx.fillStyle = '#fff';
  ctx.font = '700 14px Fredoka';
  ctx.fillText('GOAL', W - 95, H / 2 - 55);

  const pct = Math.min(100, mg.progress * 100);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, W / 2 - 100, H - 50, 200, 20, 6);
  ctx.fill();
  ctx.fillStyle = teamColor;
  roundRect(ctx, W / 2 - 98, H - 48, pct * 1.96, 16, 4);
  ctx.fill();
}

function drawSwim(ctx, mg, teamColor, time) {
  drawWater(ctx, 0, 0, W, H, time);
  for (const r of mg.rocks) {
    ctx.fillStyle = '#c87868';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a090';
    ctx.beginPath();
    ctx.arc(r.x - 4, r.y - 4, r.r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawRedPanda(ctx, mg.playerX, mg.playerY, 1, time * 0.01, teamColor);
  const remain = Math.max(0, 25 - mg.timer / 1000);
  ctx.fillStyle = '#fff';
  ctx.font = '600 16px Fredoka';
  ctx.textAlign = 'center';
  ctx.fillText(`Survive: ${remain.toFixed(1)}s`, W / 2, 40);
}

function drawClimb(ctx, mg, teamColor, time) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#87c8f0');
  g.addColorStop(0.5, '#6a98c0');
  g.addColorStop(1, '#4a7858');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#5a5048';
  for (let i = 0; i < 12; i++) {
    const ry = 50 + i * 42;
    ctx.beginPath();
    ctx.ellipse(W / 2 + (i % 2 ? 30 : -30), ry, 50, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRedPanda(ctx, W / 2, mg.playerY, 1, time * 0.01, teamColor);

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, 20, 20, 150, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#4ad4ff';
  roundRect(ctx, 22, 22, mg.stamina * 1.46, 12, 3);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = '600 14px Fredoka';
  ctx.fillText(`Ledges: ${mg.rocks}/${mg.target}`, 20, 55);
  ctx.fillText('Hold SPACE to climb', W / 2, H - 30);
}

function drawArchery(ctx, mg, teamColor) {
  drawSky(ctx, W, H);
  drawGrass(ctx, 0, H - 80, W, 80);

  for (const t of mg.targets) {
    ctx.fillStyle = t.hit ? '#888' : '#e85848';
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = t.hit ? '#666' : '#e85848';
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawRedPanda(ctx, 80, H - 70, 1, 0, teamColor);

  const px = 100;
  const py = H - 60;
  ctx.strokeStyle = teamColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(mg.angle) * 200 * mg.power, py + Math.sin(mg.angle) * 200 * mg.power);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, W / 2 - 80, 20, 160, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#ff8040';
  roundRect(ctx, W / 2 - 78, 22, mg.power * 156, 16, 4);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = '14px Fredoka';
  ctx.textAlign = 'center';
  ctx.fillText(`Hits: ${mg.hits}/3  Arrows: ${mg.arrows}`, W / 2, 60);
}

function drawBalance(ctx, mg, teamColor, time) {
  drawWater(ctx, 0, H - 100, W, 100, time);
  drawSky(ctx, W, H - 100, time);

  ctx.fillStyle = '#8a6848';
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(mg.pos * 0.35);
  roundRect(ctx, -200, -8, 400, 16, 4);
  ctx.fill();
  ctx.restore();

  drawRedPanda(ctx, W / 2 + mg.pos * 180, H / 2 - 20, mg.pos > 0 ? 1 : -1, time * 0.01, teamColor);

  const remain = Math.max(0, mg.goal - mg.time);
  ctx.fillStyle = '#fff';
  ctx.font = '600 16px Fredoka';
  ctx.textAlign = 'center';
  ctx.fillText(`${remain.toFixed(1)}s remaining — A/D to balance`, W / 2, 40);
}

function drawMemory(ctx, mg, teamColor, time) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#1a1848');
  g.addColorStop(1, '#2a2868');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const crystals = mg.colors;
  crystals.forEach((col, i) => {
    const cx = 200 + i * 140;
    const cy = H / 2;
    const lit =
      mg.phase === 'show' &&
      mg.showing > 0 &&
      mg.sequence[mg.showing - 1] === i &&
      (mg.showTimer || 0) < 550;
    const glow = lit || (mg.playerSeq.includes(i) && mg.phase === 'input');

    if (glow) {
      ctx.shadowColor = col;
      ctx.shadowBlur = 30;
    }
    ctx.fillStyle = glow ? col : '#3a3868';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 50);
    ctx.lineTo(cx + 40, cy);
    ctx.lineTo(cx, cy + 50);
    ctx.lineTo(cx - 40, cy);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#fff';
    ctx.font = '700 20px Fredoka';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx, cy + 8);
  });

  ctx.fillStyle = '#fff';
  ctx.font = '600 15px Fredoka';
  ctx.textAlign = 'center';
  ctx.fillText(mg.message || 'Crystal Recall', W / 2, 50);
  ctx.fillText(`Round ${mg.round}/4`, W / 2, 75);
}
