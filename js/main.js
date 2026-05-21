import { TEAMS, CHALLENGES, SCROLL_NAMES, W, H } from './constants.js';
import { initInput, isDown, clearKeys } from './input.js';
import {
  drawSky,
  drawTeamAnimal,
  drawRedPanda,
  drawScrollIcon,
  roundRect,
  drawTextBox,
  spawnParticles,
  updateParticles,
  drawParticles,
} from './graphics.js';
import { createIslandState, updateIsland, drawIsland } from './island.js';
import { createMinigame, updateMinigame, drawMinigame, initMemorySequence } from './minigames.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const scrollBar = document.getElementById('scroll-bar');
const hintEl = document.getElementById('hint');

const STATE = {
  TITLE: 'title',
  TEAM: 'team',
  ISLAND: 'island',
  MINIGAME: 'minigame',
  SCROLL_GET: 'scroll_get',
  VICTORY: 'victory',
};

const game = {
  state: STATE.TITLE,
  team: null,
  teamIndex: 0,
  scrolls: [false, false, false, false, false, false],
  island: null,
  minigame: null,
  particles: [],
  time: 0,
  scrollAnim: null,
  _enterCooldown: 0,
};

initInput();
initScrollBar();

function initScrollBar() {
  scrollBar.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const slot = document.createElement('div');
    slot.className = 'scroll-slot';
    slot.title = SCROLL_NAMES[i];
    scrollBar.appendChild(slot);
  }
}

function updateScrollHUD() {
  const slots = scrollBar.querySelectorAll('.scroll-slot');
  slots.forEach((slot, i) => {
    slot.classList.toggle('earned', game.scrolls[i]);
  });
  const count = game.scrolls.filter(Boolean).length;
  hintEl.textContent =
    count >= 6
      ? 'Return to the central shrine and press SPACE!'
      : 'Explore the island — enter glowing zones and press SPACE';
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(now - last, 50);
  last = now;
  game.time = now;
  updateParticles(game.particles);

  ctx.clearRect(0, 0, W, H);

  switch (game.state) {
    case STATE.TITLE:
      updateTitle(dt);
      drawTitle();
      break;
    case STATE.TEAM:
      updateTeamSelect();
      drawTeamSelect();
      break;
    case STATE.ISLAND:
      updateIslandState(dt);
      drawIsland(ctx, game.island, game, now);
      break;
    case STATE.MINIGAME:
      updateMinigameState(dt);
      drawMinigame(ctx, game.minigame, game, now);
      if (
        game.minigame.messageTimer > 0 &&
        game.minigame.message &&
        !game.minigame.won &&
        !game.minigame.lost
      ) {
        drawTextBox(ctx, game.minigame.message, W / 2 - 200, 70, 400, game.team?.color ?? '#fff');
      }
      break;
    case STATE.SCROLL_GET:
      updateScrollGet(dt);
      drawScrollGet();
      break;
    case STATE.VICTORY:
      updateVictory();
      drawVictory();
      break;
  }

  drawParticles(ctx, game.particles);
  requestAnimationFrame(loop);
}

function updateTitle(dt) {
  if (isDown('Space') || isDown('Enter')) {
    game.state = STATE.TEAM;
    clearKeys();
  }
}

function drawTitle() {
  drawSky(ctx, W, H, game.time);

  ctx.fillStyle = 'rgba(10, 30, 50, 0.4)';
  ctx.fillRect(0, H * 0.55, W, H * 0.45);

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = '700 52px Fredoka, sans-serif';
  ctx.fillText('Scroll Quest Island', W / 2, 120);

  ctx.font = '400 20px Fredoka, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('A festival adventure — collect all 6 sacred scrolls!', W / 2, 165);

  drawRedPanda(ctx, W / 2, H / 2 + 30, 1, game.time * 0.008, '#e85d4a');

  ctx.font = '600 16px Fredoka';
  ctx.fillStyle = '#ffe880';
  const pulse = 0.7 + Math.sin(game.time * 0.004) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillText('Press SPACE to begin', W / 2, H - 60);
  ctx.globalAlpha = 1;

  ctx.font = '14px Fredoka';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('Play as Riko the Red Panda — NOT a cat!', W / 2, H - 30);
}

function updateTeamSelect() {
  if (isDown('ArrowLeft') || isDown('KeyA')) {
    game.teamIndex = (game.teamIndex + TEAMS.length - 1) % TEAMS.length;
    clearKeys();
  }
  if (isDown('ArrowRight') || isDown('KeyD')) {
    game.teamIndex = (game.teamIndex + 1) % TEAMS.length;
    clearKeys();
  }
  if (isDown('Space') || isDown('Enter')) {
    game.team = TEAMS[game.teamIndex];
    game.state = STATE.ISLAND;
    game.island = createIslandState();
    hud.classList.remove('hidden');
    updateScrollHUD();
    clearKeys();
    spawnParticles(game.particles, W / 2, H / 2, 20, game.team.color);
  }
}

function drawTeamSelect() {
  drawSky(ctx, W, H, game.time);

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = '700 36px Fredoka';
  ctx.fillText('Choose Your Team', W / 2, 70);

  ctx.font = '16px Fredoka';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('Each clan has its own spirit animal companion', W / 2, 105);

  const team = TEAMS[game.teamIndex];
  const cardW = 320;
  const cardX = W / 2 - cardW / 2;
  const cardY = 140;

  ctx.fillStyle = 'rgba(10, 22, 40, 0.85)';
  roundRect(ctx, cardX, cardY, cardW, 280, 16);
  ctx.fill();
  ctx.strokeStyle = team.color;
  ctx.lineWidth = 4;
  ctx.stroke();

  drawTeamAnimal(ctx, W / 2, cardY + 120, team.animal, team.color, 2, game.time * 0.005);

  ctx.fillStyle = team.color;
  ctx.font = '700 28px Fredoka';
  ctx.fillText(team.name, W / 2, cardY + 200);

  ctx.fillStyle = '#fff';
  ctx.font = '400 16px Fredoka';
  ctx.fillText(team.motto, W / 2, cardY + 230);

  ctx.font = '14px Fredoka';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('← → to browse teams', W / 2, cardY + 265);

  drawTextBox(ctx, 'Press SPACE to join', W / 2 - 120, H - 80, 240, team.color);

  // Team dots
  TEAMS.forEach((t, i) => {
    ctx.beginPath();
    ctx.arc(W / 2 - 60 + i * 40, cardY + 300, i === game.teamIndex ? 10 : 6, 0, Math.PI * 2);
    ctx.fillStyle = i === game.teamIndex ? t.color : 'rgba(255,255,255,0.3)';
    ctx.fill();
  });
}

function updateIslandState(dt) {
  const result = updateIsland(game.island, game, dt);
  if (result === 'victory') {
    game.state = STATE.VICTORY;
    spawnParticles(game.particles, W / 2, H / 2, 50, '#ffe060');
    clearKeys();
    return;
  }
  if (result) {
    startMinigame(result);
  }
}

function startMinigame(id) {
  game.state = STATE.MINIGAME;
  game.minigame = createMinigame(id);
  if (id === 'memory') initMemorySequence(game.minigame);
  game.minigame.message = getChallengeHint(id);
  clearKeys();
}

function getChallengeHint(id) {
  const hints = {
    sprint: 'D/→ to run! Dodge obstacles in 3 lanes.',
    swim: 'WASD to swim — survive 25 seconds!',
    climb: 'Hold SPACE to climb — reach 8 ledges!',
    archery: 'A/D aim, SPACE shoots — hit 3 targets!',
    balance: 'A/D to stay on the beam for 12 seconds!',
    memory: 'Watch crystals, press 1-4 to repeat!',
  };
  return hints[id] || '';
}

function updateMinigameState(dt) {
  if (!game.minigame.messageTimer) {
    game.minigame.messageTimer = 180;
  }
  if (game.minigame.messageTimer > 0) {
    game.minigame.messageTimer -= dt * 0.06;
  }

  const result = updateMinigame(game.minigame, game, dt);
  if (result === 'win') {
    const ch = CHALLENGES.find((c) => c.id === game.minigame.id);
    if (ch && !game.scrolls[ch.scroll]) {
      game.scrollAnim = { scrollIndex: ch.scroll, timer: 0 };
      game.state = STATE.SCROLL_GET;
      clearKeys();
    } else {
      returnToIsland();
    }
  } else if (result === 'lose') {
    returnToIsland();
  }
}

function returnToIsland() {
  game.state = STATE.ISLAND;
  game.minigame = null;
  clearKeys();
}

function updateScrollGet(dt) {
  game.scrollAnim.timer += dt;
  const canContinue = game.scrollAnim.timer > 800;
  if (canContinue && (game.scrollAnim.timer > 4000 || isDown('Space') || isDown('Enter'))) {
    game.scrolls[game.scrollAnim.scrollIndex] = true;
    updateScrollHUD();
    spawnParticles(game.particles, W / 2, H / 2, 40, '#ffd060');
    returnToIsland();
    clearKeys();
  }
}

function drawScrollGet() {
  drawSky(ctx, W, H, game.time);
  const idx = game.scrollAnim.scrollIndex;
  const t = game.scrollAnim.timer;

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, W, H);

  const scale = 1 + Math.sin(t * 0.005) * 0.1;
  ctx.save();
  ctx.translate(W / 2, H / 2 - 20);
  ctx.scale(scale, scale);
  drawScrollIcon(ctx, 0, 0, 48, true);
  ctx.restore();

  ctx.fillStyle = '#ffe880';
  ctx.textAlign = 'center';
  ctx.font = '700 32px Fredoka';
  ctx.fillText('Scroll Earned!', W / 2, H / 2 + 60);

  ctx.font = '600 22px Fredoka';
  ctx.fillStyle = '#fff';
  ctx.fillText(SCROLL_NAMES[idx], W / 2, H / 2 + 100);

  const count = game.scrolls.filter(Boolean).length + 1;
  ctx.font = '16px Fredoka';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(`${count}/6 scrolls collected`, W / 2, H / 2 + 135);

  drawTextBox(ctx, 'Press SPACE to continue', W / 2 - 140, H - 80, 280, '#ffe060');
}

function updateVictory() {
  if (isDown('Space') || isDown('Enter')) {
    game.state = STATE.TITLE;
    game.team = null;
    game.scrolls = [false, false, false, false, false, false];
    game.island = null;
    hud.classList.add('hidden');
    initScrollBar();
    clearKeys();
  }
}

function drawVictory() {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#1a2858');
  g.addColorStop(0.5, '#2a3878');
  g.addColorStop(1, '#1a2048');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 6; i++) {
    drawScrollIcon(ctx, W / 2 - 80 + i * 32, 100, 22, true);
  }

  ctx.fillStyle = '#ffe880';
  ctx.textAlign = 'center';
  ctx.font = '700 48px Fredoka';
  ctx.fillText('🏆 Island Champion! 🏆', W / 2, 180);

  ctx.font = '20px Fredoka';
  ctx.fillStyle = '#fff';
  ctx.fillText(`${game.team?.name || 'Hero'} triumphs with Riko!`, W / 2, 230);

  drawRedPanda(ctx, W / 2 - 50, H / 2 + 20, 1, game.time * 0.01, game.team?.color ?? '#e85d4a');
  if (game.team) {
    drawTeamAnimal(ctx, W / 2 + 50, H / 2 + 20, game.team.animal, game.team.color, 1.5, game.time * 0.005);
  }

  ctx.font = '16px Fredoka';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('All 6 sacred scrolls united at the shrine!', W / 2, H / 2 + 90);

  drawTextBox(ctx, 'Press SPACE — Play Again', W / 2 - 140, H - 70, 280, game.team?.color ?? '#ffe060');
}

requestAnimationFrame(loop);