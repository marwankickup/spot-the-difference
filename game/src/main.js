// main.js — boots Double Take, paints the two panels, draws the found
// markers and hint pulse, and runs the level-select and end overlays.

import { LEVELS } from './levels.js';
import { paintScene } from './scenes.js';
import {
  createGame, startLevel, clickAt, useHint, tick, remaining, formatClock,
} from './game.js';
import { toViewBox, makeLens, makeKeyboardRing } from './input.js';
import { playFound, playMiss, playHint, playWin, playLose, playTick } from './audio.js';

const game = createGame();
const $ = (id) => document.getElementById(id);
const els = {
  title: $('level-title'), clock: $('clock'), score: $('score'),
  left: $('left-count'), streak: $('streak'), message: $('message'),
  panelA: $('panel-a'), panelB: $('panel-b'),
  marksA: $('marks-a'), marksB: $('marks-b'),
  select: $('select-screen'), overlay: $('overlay'),
  overlayTitle: $('overlay-title'), overlayBody: $('overlay-body'),
  hintBtn: $('hint-btn'), progress: $('progress'),
};
let lenses = [];
let lastTickSecond = -1;
let lastFrame = performance.now();

const keyboard = makeKeyboardRing(
  (x, y, panel) => guess(x, y, panel),
  () => spendHint(),
);

function markerSvg(spot, kind) {
  const cls = kind === 'hint' ? 'mark hint-pulse' : 'mark found-mark';
  const ring = `<circle cx="${spot.x}" cy="${spot.y}" r="${spot.r}" class="${cls}"/>`;
  const old =
    spot.fx !== undefined
      ? `<circle cx="${spot.fx}" cy="${spot.fy}" r="${spot.r}" class="${cls} old-spot"/>`
      : '';
  return { ring, old };
}

function paintMarks() {
  let a = '';
  let b = '';
  for (const spot of game.spots) {
    if (game.found.has(spot.id)) {
      const m = markerSvg(spot, 'found');
      a += m.old || m.ring;
      b += m.ring;
    }
  }
  if (game.hintSpot && !game.found.has(game.hintSpot.id)) {
    const m = markerSvg(game.hintSpot, 'hint');
    a += m.old || m.ring;
    b += m.ring;
  }
  if (keyboard.ring.visible && game.screen === 'hunt') {
    const r = keyboard.ring;
    const ring = `<circle cx="${r.x}" cy="${r.y}" r="16" class="key-ring"/><circle cx="${r.x}" cy="${r.y}" r="2.5" class="key-dot"/>`;
    if (r.panel === 'A') a += ring; else b += ring;
  }
  els.marksA.innerHTML = a;
  els.marksB.innerHTML = b;
}

function paintPanels() {
  els.panelA.querySelector('.scene').innerHTML = paintScene(game.level, game.level.objects, 'A');
  els.panelB.querySelector('.scene').innerHTML = paintScene(game.level, game.panelB, 'B');
  lenses.forEach((l) => l.refresh());
  paintMarks();
}

function paintHud() {
  els.title.textContent = game.level ? `${game.levelIndex + 1}. ${game.level.name}` : 'Double Take';
  els.clock.textContent = formatClock(game.secondsLeft);
  els.clock.classList.toggle('urgent', game.screen === 'hunt' && game.secondsLeft <= 15);
  els.score.textContent = String(game.score);
  els.left.textContent = game.level ? `${remaining(game)} left` : '';
  els.left.classList.toggle('one-left', game.level && remaining(game) === 1);
  els.streak.textContent = game.streak > 1 ? `Streak x${game.streak}` : '';
  els.message.textContent = game.message;
  els.hintBtn.textContent = `Hint (${game.hintsLeft})`;
  els.hintBtn.disabled = game.screen !== 'hunt' || game.hintsLeft <= 0;
  const total = game.spots.length || 1;
  els.progress.style.width = `${(game.found.size / total) * 100}%`;
}

function showOverlay(title, body, buttons) {
  els.overlayTitle.textContent = title;
  els.overlayBody.innerHTML = body;
  const row = $('overlay-buttons');
  row.innerHTML = '';
  for (const [label, fn] of buttons) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.addEventListener('click', fn);
    row.appendChild(btn);
  }
  els.overlay.hidden = false;
}

function starsText(n) {
  return '★'.repeat(n) + '☆'.repeat(3 - n);
}

function endScreen() {
  const won = game.screen === 'complete';
  const last = game.levelIndex === LEVELS.length - 1;
  if (won) playWin(); else playLose();
  const body = won
    ? `<p class="big-stars">${starsText(game.stars[game.levelIndex] || 1)}</p>` +
      `<p>Score ${game.score} · ${game.misses} misses · ${formatClock(game.secondsLeft)} to spare</p>` +
      (last ? '<p>You cleared every hunt. Campaign complete!</p>' : '')
    : `<p>${remaining(game)} differences stayed hidden.</p><p>Score ${game.score}</p>`;
  const buttons = [];
  if (won && !last) buttons.push(['Next level', () => begin(game.levelIndex + 1)]);
  buttons.push([won ? 'Replay' : 'Try again', () => begin(game.levelIndex)]);
  buttons.push(['Level select', showSelect]);
  showOverlay(won ? 'Level Complete!' : 'Out of Time', body, buttons);
}

function guess(x, y, panel) {
  const result = clickAt(game, x, y, panel);
  if (!result) return;
  if (result.type === 'found') playFound(game.streak); else playMiss();
  paintMarks();
  paintHud();
  if (game.screen === 'complete' || game.screen === 'failed') endScreen();
}

function spendHint() {
  const spot = useHint(game);
  if (!spot) return;
  playHint();
  paintMarks();
  paintHud();
}

function begin(index) {
  els.overlay.hidden = true;
  els.select.hidden = true;
  startLevel(game, index);
  keyboard.ring.visible = false;
  paintPanels();
  paintHud();
}

function showSelect() {
  els.overlay.hidden = true;
  game.screen = 'select';
  const grid = $('level-grid');
  grid.innerHTML = '';
  LEVELS.forEach((level, i) => {
    const card = document.createElement('button');
    card.className = 'level-card';
    const locked = i >= game.unlocked;
    card.disabled = locked;
    card.innerHTML =
      `<span class="card-thumb">${paintScene(level, level.objects, `card${i}`)}</span>` +
      `<span class="card-num">${i + 1}</span><span class="card-name">${level.name}</span>` +
      `<span class="card-meta">${level.diffs.length} differences · ${formatClock(level.time)}</span>` +
      `<span class="card-stars">${locked ? 'Locked' : starsText(game.stars[i] || 0)}</span>`;
    card.addEventListener('click', () => begin(i));
    grid.appendChild(card);
  });
  els.select.hidden = false;
  paintHud();
}

function wirePanel(wrap, panel) {
  const svgHost = wrap.querySelector('.scene');
  const lens = makeLens(wrap, svgHost);
  lenses.push(lens);
  wrap.addEventListener('pointermove', (e) => {
    if (game.screen === 'hunt') lens.show(e.clientX, e.clientY);
  });
  wrap.addEventListener('pointerleave', () => lens.hide());
  wrap.addEventListener('click', (e) => {
    const svg = svgHost.querySelector('svg');
    if (!svg) return;
    const p = toViewBox(svg, e.clientX, e.clientY);
    guess(p.x, p.y, panel);
  });
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.screen === 'hunt') {
    const ended = tick(game, dt);
    const whole = Math.ceil(game.secondsLeft);
    if (whole !== lastTickSecond) {
      lastTickSecond = whole;
      if (whole <= 5 && whole > 0) playTick();
      paintHud();
    }
    if (ended) endScreen();
  }
  requestAnimationFrame(frame);
}

wirePanel(els.panelA, 'A');
wirePanel(els.panelB, 'B');
els.hintBtn.addEventListener('click', spendHint);
$('restart-btn').addEventListener('click', () => begin(game.levelIndex));
$('select-btn').addEventListener('click', showSelect);
document.addEventListener('keydown', (e) => {
  if (game.screen === 'hunt' && keyboard.handle(e)) {
    paintMarks();
    paintHud();
  }
});

// Test hook: lets the maker's own playtest read state and click spots.
window.__doubleTake = { game, begin, guess, LEVELS };

showSelect();
begin(0);
requestAnimationFrame(frame);
