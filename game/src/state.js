// The game state and the puzzle rules: what each hotspot does, in what order,
// and when the game is won. Walking is part of the rules too — Wren walks to a
// hotspot and only then does the thing, so the answer never lags the walk.
import { FIELD, HOTSPOTS, WALK } from './config.js';
import { ITEM_MATCHES, ITEM_OILCAN, addItem, createInventory, hasItem } from './inventory.js';
import { LINES, NOTE_TEXT, bramLine } from './dialogue.js';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_UNLOCK = 2;
export const EVENT_OIL = 4;
export const EVENT_MATCHES = 8;
export const EVENT_LIT = 16;
export const EVENT_WIN = 32;

export function createState() {
  return {
    time: 0,
    wrenX: 620,
    wrenTarget: null,
    wrenFacing: 1,
    walking: false,
    pending: null, // { hotspotId, itemId } waiting for Wren to arrive
    flags: {
      doorUnlocked: false,
      lampOiled: false,
      hasMatches: false,
      lampLit: false,
      metBram: false,
      readLog: false,
      won: false,
    },
    inventory: createInventory(),
    dialogue: { speaker: 'Wren', line: LINES.intro },
    solved: 0, // puzzles solved, out of 4: door, oil, matches, light
    beamAngle: -0.5,
  };
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

/** The verb the cursor offers for a hotspot, given the selected inventory item. */
export function verbFor(state, hotspot) {
  const selected = state.inventory.selected;
  if (selected) {
    const item = state.inventory.items.find((i) => i.id === selected);
    return item ? `Use ${item.name} on` : hotspot.verb;
  }
  return hotspot.verb;
}

/**
 * Queue a click: Wren walks to the hotspot, then `resolveAction` runs.
 * Clicking the ground just walks there.
 */
export function clickAt(state, x, y) {
  const hotspot = HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  if (!hotspot) {
    state.pending = null;
    state.wrenTarget = Math.max(40, Math.min(FIELD.width - 40, x));
    return EVENT_NONE;
  }
  state.pending = { hotspotId: hotspot.id, itemId: state.inventory.selected };
  state.wrenTarget = hotspot.walkTo;
  return EVENT_NONE;
}

/** One fixed step: move Wren, and run the pending action on arrival. */
export function stepState(state, dt) {
  // The clock stops the moment the lamp is lit; the beam keeps sweeping.
  if (!state.flags.won) state.time += dt;
  let events = EVENT_NONE;
  if (state.wrenTarget !== null) {
    const dx = state.wrenTarget - state.wrenX;
    const move = WALK.speed * dt;
    state.walking = Math.abs(dx) > 2;
    if (state.walking) {
      state.wrenFacing = dx > 0 ? 1 : -1;
      state.wrenX += Math.sign(dx) * Math.min(move, Math.abs(dx));
    } else {
      state.wrenX = state.wrenTarget;
      state.wrenTarget = null;
      state.walking = false;
      if (state.pending) {
        const pending = state.pending;
        state.pending = null;
        events |= resolveAction(state, pending.hotspotId, pending.itemId);
      }
    }
  }
  if (state.flags.lampLit) state.beamAngle += dt * 0.5;
  return events;
}

function say(state, speaker, line) {
  state.dialogue = { speaker, line };
}

/** The puzzle itself. Returns the events the action caused. */
export function resolveAction(state, hotspotId, itemId) {
  const f = state.flags;
  const inv = state.inventory;
  switch (hotspotId) {
    case 'door': {
      if (f.doorUnlocked) { say(state, 'Wren', 'The door stands open. The stair climbs up to the lamp.'); return EVENT_NONE; }
      if (itemId === 'key') {
        f.doorUnlocked = true;
        state.solved += 1;
        say(state, 'Wren', LINES.doorUnlocked);
        return EVENT_UNLOCK;
      }
      say(state, 'Wren', LINES.doorLocked);
      return EVENT_NONE;
    }
    case 'lamp': {
      if (f.lampLit) { say(state, 'Wren', LINES.lampLit); return EVENT_NONE; }
      if (itemId === 'matches' && f.hasMatches && f.lampOiled) {
        f.lampLit = true;
        f.won = true;
        state.solved += 1;
        say(state, 'Wren', LINES.lampLit);
        return EVENT_LIT | EVENT_WIN;
      }
      if (itemId === 'oilcan' && hasItem(inv, 'oilcan')) {
        if (!f.doorUnlocked) { say(state, 'Wren', LINES.lampNeedsDoor); return EVENT_NONE; }
        f.lampOiled = true;
        state.solved += 1;
        say(state, 'Wren', LINES.lampOiled);
        return EVENT_OIL;
      }
      if (!f.doorUnlocked) { say(state, 'Wren', LINES.lampNeedsDoor); return EVENT_NONE; }
      if (!f.lampOiled) { say(state, 'Wren', LINES.lampDark); return EVENT_NONE; }
      say(state, 'Wren', 'The lamp is oiled and waiting. It only needs a flame — Bram has the matches.');
      return EVENT_NONE;
    }
    case 'bram': {
      if (itemId) { say(state, 'Bram', '“Not on me, lass — on the lamp.”'); return EVENT_NONE; }
      if (f.lampOiled && !f.hasMatches) {
        f.hasMatches = true;
        state.solved += 1;
        addItem(inv, ITEM_MATCHES);
        say(state, 'Bram', bramLine(f));
        return EVENT_MATCHES;
      }
      const line = bramLine(f);
      if (!f.metBram) f.metBram = true;
      say(state, 'Bram', line);
      return EVENT_NONE;
    }
    case 'oilcan': {
      if (hasItem(inv, 'oilcan')) { say(state, 'Wren', 'The oil can is already in your satchel.'); return EVENT_NONE; }
      addItem(inv, ITEM_OILCAN);
      say(state, 'Wren', LINES.oilTaken);
      return EVENT_PICKUP;
    }
    case 'logbook': {
      f.readLog = true;
      say(state, 'Wren', LINES.logbook);
      return EVENT_NONE;
    }
    case 'boat': say(state, 'Wren', LINES.boat); return EVENT_NONE;
    case 'gull': say(state, 'Wren', LINES.gull); return EVENT_NONE;
    case 'shed': say(state, 'Wren', LINES.shed); return EVENT_NONE;
    default: return EVENT_NONE;
  }
}

/** Clicking an inventory item: select it, or read the note. */
export function useInventoryItem(state, id) {
  if (id === 'note') {
    say(state, "Keeper's note", NOTE_TEXT);
    return EVENT_NONE;
  }
  const inv = state.inventory;
  inv.selected = inv.selected === id ? null : id;
  const item = inv.items.find((i) => i.id === id);
  if (item && inv.selected) say(state, 'Wren', `${item.name}. ${item.blurb}`);
  return EVENT_NONE;
}
