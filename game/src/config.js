// Every tuning number, colour and hotspot in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 600, seaY: 430 };

export const STEP = 1 / 60;

export const WALK = { speed: 260, bob: 3 };

export const PALETTE = {
  backdrop: '#101527',
  skyTop: '#141a33',
  skyMid: '#3a2b52',
  skyLow: '#e8905a',
  sea: '#1d3a4d',
  seaDark: '#142c3d',
  wave: '#7fb3c8',
  rock: '#232838',
  rockHi: '#333a52',
  sand: '#8a6f4d',
  sandHi: '#a8875f',
  tower: '#f2ead8',
  towerBand: '#b4452f',
  towerDark: '#c9bfa5',
  lampGlass: '#ffd97a',
  lampDark: '#2c3448',
  shed: '#5d4630',
  shedRoof: '#3e2f22',
  windowWarm: '#ffc46b',
  wood: '#6b4e33',
  bramCoat: '#3d4a2e',
  bramBeard: '#d8d2c0',
  wrenCoat: '#2e3d5c',
  wrenScarf: '#c93b2e',
  panel: '#141a2ee6',
  panelEdge: '#6b5a3e',
  text: '#f2ead8',
  muted: '#b9b3a4',
  gold: '#f2c94c',
  hotspot: '#ffd97a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) win is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-seconds';

/**
 * Hotspots, in logical coordinates. `verb` is what the cursor offers by default;
 * `walkTo` is where Wren stops to use it. `id` is the hotspot's key in the world.
 */
export const HOTSPOTS = [
  { id: 'door', label: 'Lamp-room door', verb: 'Open', x: 1012, y: 470, w: 76, h: 130, walkTo: 1000 },
  { id: 'lamp', label: 'The lamp', verb: 'Look at', x: 1036, y: 108, w: 64, h: 84, walkTo: 1000 },
  { id: 'bram', label: 'Old Bram', verb: 'Talk to', x: 830, y: 452, w: 64, h: 148, walkTo: 800 },
  { id: 'oilcan', label: 'Oil can', verb: 'Take', x: 268, y: 540, w: 52, h: 60, walkTo: 300 },
  { id: 'logbook', label: "Keeper's logbook", verb: 'Read', x: 150, y: 500, w: 66, h: 70, walkTo: 190 },
  { id: 'boat', label: 'Rowboat', verb: 'Look at', x: 420, y: 556, w: 110, h: 44, walkTo: 470 },
  { id: 'gull', label: 'A gull', verb: 'Look at', x: 620, y: 150, w: 60, h: 36, walkTo: 620 },
  { id: 'shed', label: 'The shed', verb: 'Look at', x: 120, y: 470, w: 130, h: 130, walkTo: 190 },
];
