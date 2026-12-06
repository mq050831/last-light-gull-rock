// The screenshot scenes behind ?shot=start|play|end. Each one sets the real
// game state to a fixed moment — a fresh arrival, mid-puzzle, and the lit lamp —
// and returns the screen to draw over it, so every screenshot is a real render
// of the game's own code, never a mock-up, and the same shot always looks the same.
import { ITEM_MATCHES, ITEM_OILCAN, addItem } from './inventory.js';
import { LINES, bramLine } from './dialogue.js';
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

/**
 * Set `state` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    state.flags.doorUnlocked = true;
    state.flags.lampOiled = true;
    state.flags.hasMatches = true;
    state.flags.metBram = true;
    state.solved = 3;
    addItem(state.inventory, ITEM_OILCAN);
    addItem(state.inventory, ITEM_MATCHES);
    state.wrenX = 800;
    state.wrenFacing = 1;
    state.time = 42;
    state.dialogue = { speaker: 'Bram', line: bramLine(state.flags) };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    state.flags.doorUnlocked = true;
    state.flags.lampOiled = true;
    state.flags.hasMatches = true;
    state.flags.metBram = true;
    state.flags.lampLit = true;
    state.flags.won = true;
    state.solved = 4;
    addItem(state.inventory, ITEM_OILCAN);
    addItem(state.inventory, ITEM_MATCHES);
    state.wrenX = 980;
    state.wrenFacing = 1;
    state.time = 96;
    state.beamAngle = 2.45; // sweeping out over the sea, toward the ship
    state.dialogue = { speaker: 'Wren', line: LINES.lampLit };
    return { screen: SCREEN_WIN };
  }
  state.wrenX = 620;
  state.wrenFacing = 1;
  state.time = 12;
  state.dialogue = { speaker: 'Wren', line: LINES.intro };
  return { screen: SCREEN_PLAY };
}
