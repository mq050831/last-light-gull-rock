// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play and win. Clicking a hotspot walks Wren to it and
// only then does the thing; clicking the satchel selects an object to use.
//
// ?shot=start|play|end stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createState, clickAt, stepState, useInventoryItem, EVENT_LIT, EVENT_MATCHES, EVENT_OIL, EVENT_PICKUP, EVENT_UNLOCK, EVENT_WIN } from './state.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, readBest(), '');
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(
    canvas,
    (hover, point) => {
      state.hoverX = point.x;
      state.hoverY = point.y;
      canvas.style.cursor = hover && hover.kind === 'hotspot' ? 'pointer' : 'default';
    },
    (point) => handleClick(point),
    (key) => handleKey(key),
  );
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    const fresh = createState();
    Object.assign(state, fresh);
    screen = SCREEN_PLAY;
    announce('Playing. Light the lamp before the ship reaches the rocks.');
  }

  function handleEvents(events) {
    if (events & EVENT_PICKUP) audio.pickup();
    if (events & EVENT_UNLOCK) audio.unlock();
    if (events & EVENT_OIL) audio.oil();
    if (events & EVENT_MATCHES) audio.pickup();
    if (events & EVENT_LIT) audio.lit();
    if (events & EVENT_WIN) {
      screen = SCREEN_WIN;
      const seconds = Math.floor(state.time);
      if (best === 0 || seconds < best) {
        best = seconds;
        saveBest(best);
      }
      announce(`The light is lit. You won in ${seconds} seconds.`);
    }
  }

  function handleClick(point) {
    if (screen === SCREEN_TITLE) { startGame(); return; }
    if (screen === SCREEN_WIN) { startGame(); return; }
    audio.click();
    // The satchel first: its slots are 140 wide, starting 96 in from the strip.
    const inv = renderer.inventoryRect;
    if (point.y >= inv.y && point.y <= inv.y + inv.h) {
      const index = Math.floor((point.x - (inv.x + 96)) / 150);
      if (index >= 0 && index < state.inventory.items.length) {
        const item = state.inventory.items[index];
        useInventoryItem(state, item.id);
        return;
      }
    }
    clickAt(state, point.x, point.y);
  }

  function handleKey(key) {
    if (key === 'mute') {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    if (key === 'escape') {
      state.inventory.selected = null;
      return;
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_WIN) startGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    if (screen === SCREEN_PLAY || screen === SCREEN_WIN) {
      while (accumulator >= STEP) {
        const events = stepState(state, STEP);
        handleEvents(events);
        accumulator -= STEP;
        if (screen === SCREEN_WIN) break;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(state, screen, best, screen === SCREEN_PLAY ? input.hoverVerb(state) : '');
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('The Last Light of Gull Rock. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
