// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred. Everything is
// painted by hand in code — no image files, no network — so the art voice is
// the game's own: a dusk shore, a lighthouse, and two small figures in it.
import { FIELD, FONT, HOTSPOTS, PALETTE, UI_FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const DIALOGUE = { x: 24, y: 606, w: 1232, h: 58 };
const INVENTORY = { x: 24, y: 670, w: 1232, h: 44 };

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function text(value, x, y, size, color, align, font = UI_FONT) {
    ctx.font = `${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function drawSky(time) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.seaY);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.seaY);
    // Stars, fading in as the eye travels up.
    ctx.fillStyle = '#e8ecff';
    for (let i = 0; i < 40; i += 1) {
      const sx = (i * 331) % FIELD.width;
      const sy = (i * 137) % 180;
      ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(time * 0.7 + i));
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Low sun, half-drowned in the haze.
    ctx.fillStyle = '#f7b267';
    ctx.beginPath();
    ctx.arc(300, 392, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7b26755';
    ctx.beginPath();
    ctx.arc(300, 392, 52, 0, Math.PI * 2);
    ctx.fill();
    // Moon, small and early.
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(1120, 70, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.skyTop;
    ctx.beginPath();
    ctx.arc(1128, 64, 17, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSea(time) {
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(0, FIELD.seaY, FIELD.width, 520 - FIELD.seaY);
    ctx.strokeStyle = PALETTE.wave;
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row += 1) {
      const y = FIELD.seaY + 22 + row * 28;
      ctx.globalAlpha = 0.45 - row * 0.1;
      ctx.beginPath();
      for (let x = 0; x <= FIELD.width; x += 16) {
        const yy = y + Math.sin(x / 90 + time * 1.2 + row * 2) * 3;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // The Gull Rock ship, out past the rocks, looking for the light.
    const sx = 620 + Math.sin(time * 0.05) * 8;
    ctx.fillStyle = '#0e1626';
    ctx.beginPath();
    ctx.moveTo(sx - 46, 470); ctx.lineTo(sx + 46, 470); ctx.lineTo(sx + 34, 486); ctx.lineTo(sx - 34, 486);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(sx - 6, 436, 6, 34);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(sx - 2, 452, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + 20, 474, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  function drawShore() {
    // The beach: sand from the water's edge down, so the shed, the boat, Bram
    // and Wren all stand on land, not in the sea.
    ctx.fillStyle = PALETTE.sand;
    ctx.fillRect(0, 520, FIELD.width, FIELD.height - 520);
    // The worn path from the shed to the lighthouse door.
    ctx.fillStyle = PALETTE.sandHi;
    ctx.beginPath();
    ctx.moveTo(150, FIELD.height);
    ctx.quadraticCurveTo(500, 640, 1000, FIELD.height);
    ctx.lineTo(1080, FIELD.height);
    ctx.quadraticCurveTo(560, 620, 260, FIELD.height);
    ctx.closePath(); ctx.fill();
    // Rocks at the water's edge.
    ctx.fillStyle = PALETTE.rock;
    for (const [x, y, w, h] of [[40, 512, 90, 26], [700, 516, 110, 22], [1180, 508, 100, 30], [880, 520, 70, 18]]) {
      ctx.beginPath();
      ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.2, y); ctx.lineTo(x + w * 0.6, y - 6); ctx.lineTo(x + w, y + h);
      ctx.closePath(); ctx.fill();
    }
    // The oil can, standing by the shed where Bram left it.
    ctx.fillStyle = '#7a8a99';
    ctx.fillRect(272, 566, 34, 26);
    ctx.fillRect(306, 556, 8, 12);
    ctx.beginPath(); ctx.moveTo(306, 558); ctx.lineTo(322, 546); ctx.lineTo(326, 552); ctx.lineTo(312, 566); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(282, 556, 12, 10);
  }

  function drawLighthouse(state) {
    const lit = state.flags.lampLit;
    // Beam, sweeping when the lamp is lit.
    if (lit) {
      const ang = state.beamAngle;
      const bx = 1068;
      const by = 150;
      const len = 700;
      const spread = 0.22;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang);
      const g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, '#ffd97acc');
      g.addColorStop(1, '#ffd97a00');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, -Math.tan(spread) * len);
      ctx.lineTo(len, Math.tan(spread) * len);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // Tower: white with red bands, the clear focal point of the scene.
    ctx.fillStyle = PALETTE.tower;
    ctx.beginPath();
    ctx.moveTo(1000, FIELD.groundY); ctx.lineTo(1018, 200); ctx.lineTo(1118, 200); ctx.lineTo(1136, FIELD.groundY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.towerBand;
    ctx.fillRect(1008, 330, 120, 34);
    ctx.fillRect(1013, 470, 110, 30);
    ctx.fillStyle = PALETTE.towerDark;
    ctx.fillRect(1000, FIELD.groundY - 8, 136, 8);
    // Gallery and lamp room.
    ctx.fillStyle = '#1c2438';
    ctx.fillRect(1006, 176, 124, 24);
    ctx.fillStyle = lit ? PALETTE.lampGlass : PALETTE.lampDark;
    ctx.fillRect(1022, 108, 92, 68);
    ctx.strokeStyle = '#1c2438';
    ctx.lineWidth = 4;
    ctx.strokeRect(1022, 108, 92, 68);
    ctx.beginPath(); ctx.moveTo(1022, 142); ctx.lineTo(1114, 142); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1068, 108); ctx.lineTo(1068, 176); ctx.stroke();
    if (lit) {
      ctx.fillStyle = '#ffd97a88';
      ctx.beginPath(); ctx.arc(1068, 142, 46, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#1c2438';
    ctx.beginPath();
    ctx.moveTo(1014, 108); ctx.lineTo(1068, 82); ctx.lineTo(1122, 108);
    ctx.closePath(); ctx.fill();
    // Door: shut, or standing open once unlocked.
    const door = HOTSPOTS[0];
    if (state.flags.doorUnlocked) {
      ctx.fillStyle = '#141a2e';
      ctx.fillRect(door.x, door.y, door.w, door.h);
      ctx.fillStyle = PALETTE.windowWarm;
      ctx.fillRect(door.x + 8, door.y + 10, door.w - 16, 26);
    } else {
      ctx.fillStyle = '#4a3220';
      ctx.fillRect(door.x, door.y, door.w, door.h);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath(); ctx.arc(door.x + door.w - 14, door.y + 66, 5, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawShed() {
    ctx.fillStyle = PALETTE.shed;
    ctx.fillRect(120, 470, 130, 130);
    ctx.fillStyle = PALETTE.shedRoof;
    ctx.beginPath();
    ctx.moveTo(108, 472); ctx.lineTo(185, 436); ctx.lineTo(262, 472);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.windowWarm;
    ctx.fillRect(140, 500, 34, 34);
    ctx.strokeStyle = '#3e2f22';
    ctx.lineWidth = 3;
    ctx.strokeRect(140, 500, 34, 34);
    ctx.beginPath(); ctx.moveTo(157, 500); ctx.lineTo(157, 534); ctx.moveTo(140, 517); ctx.lineTo(174, 517); ctx.stroke();
    // Crate with the logbook, and the oil can beside it.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(150, 556, 66, 44);
    ctx.strokeStyle = '#3e2f22';
    ctx.strokeRect(150, 556, 66, 44);
    ctx.fillStyle = '#efe6c8';
    ctx.fillRect(158, 540, 50, 16);
    ctx.strokeStyle = '#8a6f4d';
    ctx.strokeRect(158, 540, 50, 16);
  }

  function drawBoat() {
    ctx.fillStyle = '#5d4630';
    ctx.beginPath();
    ctx.moveTo(420, 566); ctx.lineTo(530, 566); ctx.lineTo(512, 596); ctx.lineTo(438, 596);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a5c3e';
    ctx.fillRect(448, 556, 54, 10);
  }

  function drawGull(time) {
    const x = 620 + Math.sin(time * 0.4) * 30;
    const y = 150 + Math.sin(time * 0.9) * 8;
    const flap = Math.sin(time * 6) * 8;
    ctx.strokeStyle = '#e8ecff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 22, y - flap); ctx.quadraticCurveTo(x - 8, y + 4, x, y);
    ctx.quadraticCurveTo(x + 8, y + 4, x + 22, y - flap);
    ctx.stroke();
  }

  function drawBram(time) {
    const x = 862;
    const y = 600;
    // Long shadow in the low light.
    ctx.fillStyle = '#00000033';
    ctx.beginPath(); ctx.ellipse(x + 26, y, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.bramCoat;
    ctx.beginPath();
    ctx.moveTo(x - 18, y); ctx.lineTo(x - 14, y - 88); ctx.lineTo(x + 14, y - 88); ctx.lineTo(x + 18, y);
    ctx.closePath(); ctx.fill();
    // Head, cap and beard — he reads by silhouette.
    ctx.fillStyle = '#d9a066';
    ctx.beginPath(); ctx.arc(x, y - 104, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.bramBeard;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 96); ctx.quadraticCurveTo(x, y - 66, x + 13, y - 96);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c3448';
    ctx.fillRect(x - 16, y - 120, 32, 10);
    ctx.fillRect(x - 20, y - 112, 40, 5);
    // His lantern, warm against the dusk.
    ctx.fillStyle = PALETTE.windowWarm;
    ctx.fillRect(x + 22, y - 62, 12, 16);
    ctx.strokeStyle = '#2c3448';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 22, y - 62, 12, 16);
    const glow = ctx.createRadialGradient(x + 28, y - 54, 2, x + 28, y - 54, 30);
    glow.addColorStop(0, '#ffd97a44');
    glow.addColorStop(1, '#ffd97a00');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + 28, y - 54, 30, 0, Math.PI * 2); ctx.fill();
    void time;
  }

  function drawWren(state) {
    const x = state.wrenX;
    const y = 600;
    ctx.fillStyle = '#00000033';
    ctx.beginPath(); ctx.ellipse(x + 10, y, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
    const lift = state.walking ? Math.sin(state.time * 12) * 3 : 0;
    // Coat, head, hair, and the red scarf she reads by.
    ctx.fillStyle = PALETTE.wrenCoat;
    ctx.beginPath();
    ctx.moveTo(x - 14, y); ctx.lineTo(x - 11, y - 62 + lift); ctx.lineTo(x + 11, y - 62 + lift); ctx.lineTo(x + 14, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath(); ctx.arc(x, y - 74 + lift, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath(); ctx.arc(x, y - 78 + lift, 12, Math.PI, 0); ctx.fill();
    ctx.fillStyle = PALETTE.wrenScarf;
    ctx.fillRect(x - 12, y - 64 + lift, 24, 7);
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 60 + lift);
    ctx.lineTo(x + 24 * state.wrenFacing, y - 44 + lift + Math.sin(state.time * 3) * 3);
    ctx.lineTo(x + 4, y - 56 + lift);
    ctx.closePath(); ctx.fill();
    // Legs, stepping when she walks.
    ctx.strokeStyle = '#1c2438';
    ctx.lineWidth = 5;
    const step = state.walking ? Math.sin(state.time * 12) * 8 : 0;
    ctx.beginPath(); ctx.moveTo(x - 5, y - 8); ctx.lineTo(x - 5 + step, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 5, y - 8); ctx.lineTo(x + 5 - step, y); ctx.stroke();
  }

  function drawHotspotGlints(state, time) {
    for (const h of HOTSPOTS) {
      if (h.id === 'oilcan' && state.inventory.items.some((i) => i.id === 'oilcan')) continue;
      const cx = h.x + h.w / 2;
      const cy = h.y + 8;
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + h.x);
      ctx.fillStyle = `rgba(255, 217, 122, ${0.35 + 0.45 * pulse})`;
      ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255, 217, 122, ${0.25 + 0.35 * pulse})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, 8 + pulse * 3, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawHover(state, hoverVerb) {
    if (!hoverVerb) return;
    ctx.font = `15px ${UI_FONT}`;
    const w = ctx.measureText(hoverVerb).width + 20;
    const x = Math.max(8, Math.min(FIELD.width - w - 8, (state.hoverX ?? 640) + 14));
    const y = Math.max(8, (state.hoverY ?? 100) - 34);
    ctx.fillStyle = '#141a2ee6';
    ctx.fillRect(x, y, w, 26);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.strokeRect(x, y, w, 26);
    text(hoverVerb, x + 10, y + 18, 15, PALETTE.gold, 'left');
  }

  /** Small vector icons for the inventory strip, one per item. */
  function drawItemIcon(id, x, y, size) {
    const s = size / 32;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (id === 'key') {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(10, 10, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, 15); ctx.lineTo(26, 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(21, 21); ctx.lineTo(25, 17); ctx.moveTo(24, 24); ctx.lineTo(28, 20); ctx.stroke();
    } else if (id === 'note') {
      ctx.fillStyle = '#efe6c8';
      ctx.fillRect(6, 4, 20, 24);
      ctx.strokeStyle = '#8a6f4d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(6, 4, 20, 24);
      ctx.beginPath(); ctx.moveTo(10, 12); ctx.lineTo(22, 12); ctx.moveTo(10, 17); ctx.lineTo(22, 17); ctx.moveTo(10, 22); ctx.lineTo(18, 22); ctx.stroke();
    } else if (id === 'oilcan') {
      ctx.fillStyle = '#7a8a99';
      ctx.fillRect(6, 12, 16, 14);
      ctx.fillRect(22, 8, 4, 8);
      ctx.beginPath(); ctx.moveTo(22, 10); ctx.lineTo(28, 4); ctx.lineTo(30, 7); ctx.lineTo(24, 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(10, 4, 6, 6);
    } else if (id === 'matches') {
      ctx.fillStyle = '#b4452f';
      ctx.fillRect(5, 10, 22, 14);
      ctx.fillStyle = '#efe6c8';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(8 + i * 6, 4, 3, 10);
      ctx.fillStyle = '#c93b2e';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(8 + i * 6, 4, 3, 3);
    }
    ctx.restore();
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h);
    ctx.font = `bold 15px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(d.speaker, DIALOGUE.x + 14, DIALOGUE.y + 20);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    const lines = wrapText(ctx, d.line, DIALOGUE.w - 28);
    if (lines.length === 1) {
      ctx.fillText(lines[0], DIALOGUE.x + 14, DIALOGUE.y + 44);
    } else {
      ctx.font = `13.5px ${FONT}`;
      ctx.fillText(lines[0], DIALOGUE.x + 14, DIALOGUE.y + 38);
      ctx.fillText(lines.slice(1).join(' '), DIALOGUE.x + 14, DIALOGUE.y + 54);
    }
  }

  function drawInventory(state) {
    ctx.fillStyle = '#0e1322ee';
    ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
    text('Satchel', INVENTORY.x + 12, INVENTORY.y + 28, 14, PALETTE.muted, 'left');
    state.inventory.items.forEach((item, i) => {
      const sx = INVENTORY.x + 96 + i * 150;
      const sy = INVENTORY.y + 4;
      const selected = state.inventory.selected === item.id;
      ctx.fillStyle = selected ? '#f2c94c33' : '#1c2438';
      ctx.fillRect(sx, sy, 140, 36);
      ctx.strokeStyle = selected ? PALETTE.gold : '#3a4358';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.strokeRect(sx, sy, 140, 36);
      drawItemIcon(item.id, sx + 4, sy + 2, 32);
      text(item.name, sx + 40, sy + 23, 14, selected ? PALETTE.gold : PALETTE.text, 'left');
    });
    if (state.inventory.selected) {
      text('Selected — click a hotspot to use it', INVENTORY.x + INVENTORY.w - 12, INVENTORY.y + 28, 13, PALETTE.muted, 'right');
    } else {
      text('Click an object to select it', INVENTORY.x + INVENTORY.w - 12, INVENTORY.y + 28, 13, PALETTE.muted, 'right');
    }
  }

  function drawHud(state, screen) {
    text('The Last Light of Gull Rock', 24, 34, 20, PALETTE.text, 'left', FONT);
    const mins = Math.floor(state.time / 60);
    const secs = Math.floor(state.time % 60);
    text(`${mins}:${String(secs).padStart(2, '0')}  ·  Puzzles ${state.solved}/4`, FIELD.width - 24, 34, 16, PALETTE.muted, 'right');
    if (screen === SCREEN_PLAY) {
      text('Click a hotspot to walk there. Click an object in your satchel to use it.', 24, 58, 13, PALETTE.muted, 'left');
    }
  }

  function drawTitle(state) {
    ctx.fillStyle = '#0e1322b8';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('The Last Light', FIELD.width / 2, 250, 64, PALETTE.text, 'center', FONT);
    text('of Gull Rock', FIELD.width / 2, 310, 40, PALETTE.gold, 'center', FONT);
    text('A point-and-click tale in one dusk. The lamp is dark, the ship is due,', FIELD.width / 2, 380, 19, PALETTE.muted, 'center');
    text('and only Wren can light the way home.', FIELD.width / 2, 408, 19, PALETTE.muted, 'center');
    text('Click or press Space to begin', FIELD.width / 2, 480, 22, PALETTE.gold, 'center');
    text('Mouse to walk and use · M mutes the sound', FIELD.width / 2, 516, 15, PALETTE.muted, 'center');
    void state;
  }

  function drawWin(state, best) {
    ctx.fillStyle = '#0e1322a8';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('The light is lit.', FIELD.width / 2, 250, 56, PALETTE.gold, 'center', FONT);
    text('Out on the water, the Gull Rock ship turns for home,', FIELD.width / 2, 320, 20, PALETTE.text, 'center');
    text('and Old Bram laughs like a boy.', FIELD.width / 2, 350, 20, PALETTE.text, 'center');
    const mins = Math.floor(state.time / 60);
    const secs = Math.floor(state.time % 60);
    text(`You lit the lamp in ${mins}:${String(secs).padStart(2, '0')}${best ? `  ·  Best ${Math.floor(best / 60)}:${String(Math.floor(best % 60)).padStart(2, '0')}` : ''}`, FIELD.width / 2, 410, 18, PALETTE.muted, 'center');
    text('Click or press Space to play again', FIELD.width / 2, 480, 20, PALETTE.gold, 'center');
  }

  /** Paint one frame: the scene, then the HUD, dialogue and inventory over it. */
  function draw(state, screen, best, hoverVerb) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(state.time);
    drawSea(state.time);
    drawShore();
    drawShed();
    drawBoat();
    drawGull(state.time);
    drawLighthouse(state);
    drawBram(state.time);
    drawWren(state);
    drawHotspotGlints(state, state.time);
    if (screen === SCREEN_TITLE) {
      drawTitle(state);
      return;
    }
    drawHud(state, screen);
    drawDialogue(state);
    drawInventory(state);
    drawHover(state, hoverVerb);
    if (screen === SCREEN_WIN) drawWin(state, best);
  }

  return { draw, inventoryRect: INVENTORY, dialogueRect: DIALOGUE };
}
