import { CHALLENGES, W, H } from './constants.js';
import {
  drawSky,
  drawGrass,
  drawWater,
  drawTree,
  drawPalm,
  drawMountain,
  drawShrine,
  drawRedPanda,
  drawScrollIcon,
  roundRect,
  drawTextBox,
} from './graphics.js';
import { isDown, anyDown } from './input.js';

export function createIslandState() {
  return {
    playerX: W / 2,
    playerY: H / 2 + 40,
    dir: 1,
    anim: 0,
    nearChallenge: null,
    showPrompt: false,
    shrineGlow: 0,
  };
}

export function updateIsland(state, game, dt) {
  const speed = 3.2;
  let dx = 0;
  let dy = 0;
  if (anyDown('KeyW', 'ArrowUp')) dy -= speed;
  if (anyDown('KeyS', 'ArrowDown')) dy += speed;
  if (anyDown('KeyA', 'ArrowLeft')) dx -= speed;
  if (anyDown('KeyD', 'ArrowRight')) dx += speed;

  state.playerX = Math.max(40, Math.min(W - 40, state.playerX + dx));
  state.playerY = Math.max(200, Math.min(H - 30, state.playerY + dy));
  if (dx !== 0) state.dir = dx > 0 ? 1 : -1;
  if (dx !== 0 || dy !== 0) state.anim += dt * 0.12;

  state.shrineGlow += dt;

  // Collision with water edges (simple bounds)
  const inWater =
    (state.playerX > 700 && state.playerY > 350) ||
    (state.playerX < 200 && state.playerY > 360);
  if (inWater) {
    state.playerY -= speed * 1.5;
  }

  state.nearChallenge = null;
  for (const ch of CHALLENGES) {
    if (game.scrolls[ch.scroll]) continue;
    const dx2 = state.playerX - ch.x;
    const dy2 = state.playerY - ch.y;
    if (Math.abs(dx2) < ch.zoneW && Math.abs(dy2) < ch.zoneH) {
      state.nearChallenge = ch;
      break;
    }
  }

  const nearShrine =
    Math.abs(state.playerX - W / 2) < 70 && Math.abs(state.playerY - 280) < 60;
  state.showPrompt = state.nearChallenge || (nearShrine && game.scrolls.filter(Boolean).length >= 6);

  if (isDown('Space') || isDown('Enter')) {
    if (state.nearChallenge && !game._enterCooldown) {
      game._enterCooldown = 30;
      return state.nearChallenge.id;
    }
    if (nearShrine && game.scrolls.filter(Boolean).length >= 6) {
      return 'victory';
    }
  }

  if (game._enterCooldown > 0) game._enterCooldown--;
  return null;
}

export function drawIsland(ctx, state, game, time) {
  drawSky(ctx, W, H, time);

  // Far mountains
  drawMountain(ctx, 50, 80, 200, 180, '#8aa0b8');
  drawMountain(ctx, 700, 60, 260, 200, '#7a90a8');
  drawMountain(ctx, 400, 100, 180, 150, '#9ab0c8');

  // Water areas
  drawWater(ctx, 650, 340, 310, 200, time);
  drawWater(ctx, 0, 360, 250, 180, time);

  // Main grass island
  drawGrass(ctx, 180, 200, 600, 340);

  // Sandy beach strips
  ctx.fillStyle = '#e8d8a0';
  ctx.beginPath();
  ctx.ellipse(120, 400, 100, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(840, 410, 90, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Paths
  ctx.strokeStyle = '#c8b888';
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.6;
  const paths = [
    [W / 2, 280, 140, 380],
    [W / 2, 280, 820, 420],
    [W / 2, 280, 780, 120],
    [W / 2, 280, 120, 100],
    [W / 2, 280, 480, 80],
    [W / 2, 280, 480, 440],
  ];
  for (const [x1, y1, x2, y2] of paths) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Decorations
  const trees = [
    [220, 250], [300, 220], [650, 240], [720, 280], [350, 320], [580, 350],
    [200, 300], [800, 300],
  ];
  trees.forEach(([tx, ty], i) => {
    drawTree(ctx, tx, ty, 0.9 + (i % 3) * 0.1, time * 0.001 + i);
  });
  drawPalm(ctx, 860, 360, 1.1);
  drawPalm(ctx, 90, 370, 1);
  drawPalm(ctx, 500, 470, 0.85);

  // Central shrine
  drawShrine(ctx, W / 2, 260, time, game.scrolls.filter(Boolean).length);

  // Challenge zones
  for (const ch of CHALLENGES) {
    const done = game.scrolls[ch.scroll];
    drawChallengeZone(ctx, ch, done, time);
  }

  // Earned scroll markers on shrine area
  let sx = W / 2 - 75;
  for (let i = 0; i < 6; i++) {
    if (game.scrolls[i]) {
      drawScrollIcon(ctx, sx + i * 30, 230, 18, true);
    }
  }

  // Player
  drawRedPanda(ctx, state.playerX, state.playerY, state.dir, state.anim, game.team?.color ?? '#e85d4a');

  // Prompt
  if (state.nearChallenge) {
    drawTextBox(ctx, `Press SPACE — ${state.nearChallenge.name}`, W / 2 - 160, H - 90, 320, game.team?.color ?? '#fff');
  } else if (state.showPrompt) {
    drawTextBox(ctx, 'All scrolls gathered! Press SPACE at shrine', W / 2 - 200, H - 90, 400, '#ffe060');
  }

  // HUD title area on canvas
  ctx.fillStyle = 'rgba(10, 22, 40, 0.5)';
  roundRect(ctx, 12, 12, 200, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 18px Fredoka, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌺 Scroll Quest Island', 24, 36);

  ctx.font = '14px Fredoka, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  const count = game.scrolls.filter(Boolean).length;
  ctx.fillText(`Scrolls: ${count}/6`, 24, 58);
}

function drawChallengeZone(ctx, ch, done, time) {
  const pulse = Math.sin(time * 0.004 + ch.scroll) * 3;
  ctx.save();
  ctx.translate(ch.x, ch.y);

  // Platform
  ctx.fillStyle = done ? 'rgba(80,80,80,0.4)' : ch.color + '55';
  ctx.beginPath();
  ctx.ellipse(0, 10, 40 + pulse, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!done) {
    ctx.strokeStyle = ch.color;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.ellipse(0, 10, 45 + pulse, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Sign post
  ctx.fillStyle = '#6a5040';
  ctx.fillRect(-4, -20, 8, 35);

  // Sign
  ctx.fillStyle = done ? '#888' : '#fff8e8';
  roundRect(ctx, -35, -45, 70, 28, 6);
  ctx.fill();
  ctx.strokeStyle = done ? '#666' : ch.color;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '20px serif';
  ctx.textAlign = 'center';
  ctx.fillText(done ? '✓' : ch.icon, 0, -26);

  ctx.fillStyle = done ? '#aaa' : '#2a2030';
  ctx.font = '600 11px Fredoka, sans-serif';
  ctx.fillText(ch.name, 0, 38);

  if (done) {
    drawScrollIcon(ctx, 0, -55, 16, true);
  }

  ctx.restore();
}
