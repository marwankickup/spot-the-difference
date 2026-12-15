// game.js — the hunt itself: state, clock, scoring, win and lose.
// Rendering lives in main.js; this module only decides what a click means.

import { LEVELS } from './levels.js';
import { applyDifferences } from './scenes.js';

export const MISS_PENALTY_SECONDS = 5;
export const HINTS_PER_LEVEL = 3;

export function createGame() {
  return {
    screen: 'select', // select | hunt | complete | failed
    levelIndex: 0,
    level: null,
    panelB: [],
    spots: [],
    found: new Set(),
    hintsLeft: HINTS_PER_LEVEL,
    hintSpot: null,
    secondsLeft: 0,
    score: 0,
    streak: 0,
    misses: 0,
    unlocked: 1,
    stars: {},
    message: '',
  };
}

export function startLevel(game, index) {
  const level = LEVELS[index];
  const { objects, spots } = applyDifferences(level);
  game.screen = 'hunt';
  game.levelIndex = index;
  game.level = level;
  game.panelB = objects;
  game.spots = spots;
  game.found = new Set();
  game.hintsLeft = HINTS_PER_LEVEL;
  game.hintSpot = null;
  game.secondsLeft = level.time;
  game.score = 0;
  game.streak = 0;
  game.misses = 0;
  game.message = `Find ${spots.length} differences`;
  return game;
}

export function remaining(game) {
  return game.spots.length - game.found.size;
}

// A click lands in viewBox coordinates (640x480). It finds a difference
// when it falls inside that spot's ring on either panel; a moved object
// also counts at the place it moved from, on panel A.
export function clickAt(game, x, y, panel) {
  if (game.screen !== 'hunt') return null;
  for (const spot of game.spots) {
    if (game.found.has(spot.id)) continue;
    const nearNew = Math.hypot(x - spot.x, y - spot.y) <= spot.r;
    const nearOld =
      panel === 'A' && spot.fx !== undefined && Math.hypot(x - spot.fx, y - spot.fy) <= spot.r;
    if (nearNew || nearOld) {
      game.found.add(spot.id);
      game.streak += 1;
      const gained = 100 + Math.min(game.streak - 1, 5) * 10;
      game.score += gained;
      game.hintSpot = null;
      game.message = remaining(game) === 1 ? 'One left!' : `Found! +${gained}`;
      if (remaining(game) === 0) finishLevel(game, true);
      return { type: 'found', spot, gained };
    }
  }
  game.misses += 1;
  game.streak = 0;
  game.secondsLeft = Math.max(0, game.secondsLeft - MISS_PENALTY_SECONDS);
  game.message = `Not there — ${MISS_PENALTY_SECONDS}s off the clock`;
  if (game.secondsLeft <= 0) finishLevel(game, false);
  return { type: 'miss', x, y };
}

export function useHint(game) {
  if (game.screen !== 'hunt' || game.hintsLeft <= 0) return null;
  const next = game.spots.find((s) => !game.found.has(s.id));
  if (!next) return null;
  game.hintsLeft -= 1;
  game.hintSpot = next;
  game.score = Math.max(0, game.score - 25);
  game.message = 'Hint: look where it pulses';
  return next;
}

export function tick(game, dtSeconds) {
  if (game.screen !== 'hunt') return false;
  game.secondsLeft -= dtSeconds;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    finishLevel(game, false);
    return true;
  }
  return false;
}

function finishLevel(game, won) {
  if (won) {
    const timeBonus = Math.round(game.secondsLeft) * 2;
    game.score += timeBonus;
    if (game.misses === 0) game.score += 150; // flawless hunt bonus
    const frac = game.secondsLeft / game.level.time;
    const stars = frac > 0.45 ? 3 : frac > 0.2 ? 2 : 1;
    game.stars[game.levelIndex] = Math.max(game.stars[game.levelIndex] || 0, stars);
    game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length, game.levelIndex + 2));
    game.screen = 'complete';
    game.message =
      game.misses === 0
        ? `Flawless! Time bonus +${timeBonus}, clean-hunt bonus +150`
        : `Level complete! Time bonus +${timeBonus}`;
  } else {
    game.screen = 'failed';
    game.message = `Out of time — ${remaining(game)} still hiding`;
  }
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
