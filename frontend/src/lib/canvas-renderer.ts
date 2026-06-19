/**
 * Canvas world renderer — PixelHQ Office palette + chibi avatars.
 */
import type { PlayerPresence } from '@shared/types';
import { TILE } from '@shared/constants';

export const TILE_SIZE = 48;

// Office HTML palette (warm wood floors + zone carpets)
export const C = {
  CANVAS_BG: '#15101f',
  FLOOR_A: '#c8b87a',
  FLOOR_B: '#b8a868',
  FLOOR_GROUT: 'rgba(0,0,0,0.10)',
  FLOOR_HI: 'rgba(255,255,255,0.06)',
  FLOOR_SH: 'rgba(0,0,0,0.08)',
  CARPET_WORK: 'rgba(100,80,200,0.22)',
  CARPET_MEET: 'rgba(40,130,70,0.22)',
  CARPET_COFF: 'rgba(180,100,20,0.22)',
  CARPET_BOARD: 'rgba(160,60,160,0.22)',
  CARPET_QUIET: 'rgba(40,40,160,0.22)',
  CARPET_LOBBY: 'rgba(80,160,200,0.18)',
  CARPET_EDGE: 'rgba(255,255,255,0.35)',
  WALL_TOP: '#f0e0c0',
  WALL_FACE: '#e0c8a0',
  WALL_SIDE: '#c0a070',
  WALL_BASE: '#2a1a08',
  DESK_TOP: '#d4a040',
  DESK_FACE: '#a87020',
  DESK_SIDE: '#c89030',
  DESK_LEG: '#7a4810',
  DESK_DRAWER: 'rgba(0,0,0,0.20)',
  MON_BACK: '#3a3248',
  MON_SCREEN: '#1a2a3a',
  MON_GLOW: '#2060a0',
  MON_UI: 'rgba(255,255,255,0.14)',
  MON_STAND: '#2a2838',
  MON_AMBIENT: 'rgba(40,120,220,0.15)',
  CHAIR_SEAT: '#8060c0',
  CHAIR_BACK: '#6040a0',
  CHAIR_LEG: '#3a2860',
  TRUNK: '#7a4a18',
  TRUNK_D: '#4a2a08',
  LEAF_1: '#5aaa2a',
  LEAF_2: '#4a9a1a',
  LEAF_3: '#3a7a10',
  LEAF_HI: '#7acc3a',
  POT: '#c06030',
  POT_D: '#8a3a10',
  COUCH_BODY: '#7050b0',
  COUCH_BACK: '#503090',
  WBOARD_SURF: '#f0ede0',
  WBOARD_FRAME: '#4a3a20',
  TABLE_MEET: '#5a7a40',
  TABLE_EDGE: '#3a5a20',
  COFFEE_CTR: '#c8a060',
  COFFEE_MACH: '#3a3848',
  STROKE: '#1a1008',
  STROKE_LITE: '#3a2818',
  ONLINE_GREEN: '#22cc88',
  PLAYER_ACCENT: '#ff9944',
  PLAYER_GLOW: 'rgba(255,200,80,0.35)',
  EYE: '#1a0a04',
  PANEL_TEXT: '#c8c0e8',
} as const;

function snap(n: number) {
  return Math.round(n);
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[],
) {
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  } else {
    const rad = Array.isArray(r) ? r[0] : r;
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad);
    ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
    ctx.fill();
  }
}

function strokeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[],
) {
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.stroke();
  }
}

function drawWoodFloor(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  x: number,
  y: number,
) {
  const S = TILE_SIZE;
  const alt = (tx + ty) % 2;
  ctx.fillStyle = alt ? C.FLOOR_B : C.FLOOR_A;
  ctx.fillRect(snap(x), snap(y), S, S);
  ctx.fillStyle = C.FLOOR_HI;
  ctx.fillRect(snap(x), snap(y), S, 1);
  ctx.fillRect(snap(x), snap(y), 1, S);
  ctx.fillStyle = C.FLOOR_SH;
  ctx.fillRect(snap(x), snap(y + S - 1), S, 1);
  ctx.fillRect(snap(x + S - 1), snap(y), 1, S);
  ctx.strokeStyle = C.FLOOR_GROUT;
  ctx.lineWidth = 0.5;
  ctx.strokeRect(snap(x) + 0.5, snap(y) + 0.5, S - 1, S - 1);
}

/** drawTile — Office warm-wood + furniture palette */
export function drawWorldTile(
  ctx: CanvasRenderingContext2D,
  type: number,
  tx: number,
  ty: number,
  screenX: number,
  screenY: number,
) {
  const S = TILE_SIZE;
  const x = screenX;
  const y = screenY;

  switch (type) {
    case TILE.FLOOR:
    case TILE.FLOOR_ACCENT:
      drawWoodFloor(ctx, tx, ty, x, y);
      return;
    case TILE.WALL: {
      ctx.fillStyle = C.WALL_FACE;
      ctx.fillRect(snap(x), snap(y), S, S);
      ctx.fillStyle = C.WALL_TOP;
      ctx.fillRect(snap(x), snap(y), S, 6);
      ctx.fillStyle = C.WALL_BASE;
      ctx.fillRect(snap(x), snap(y + S - 4), S, 4);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 1;
      [12, 24, 36].forEach((oy) => {
        ctx.beginPath();
        ctx.moveTo(x, y + oy);
        ctx.lineTo(x + S, y + oy);
        ctx.stroke();
      });
      ctx.strokeStyle = C.STROKE;
      ctx.lineWidth = 2;
      ctx.strokeRect(snap(x), snap(y), S, S);
      return;
    }
    case TILE.WINDOW: {
      ctx.fillStyle = C.WALL_FACE;
      ctx.fillRect(snap(x), snap(y), S, S);
      ctx.fillStyle = C.WALL_TOP;
      ctx.fillRect(snap(x), snap(y), S, 4);
      ctx.fillStyle = '#6a4a20';
      ctx.fillRect(snap(x + 6), snap(y + 6), S - 12, S - 12);
      ctx.fillStyle = 'rgba(160,210,240,0.6)';
      ctx.fillRect(snap(x + 8), snap(y + 8), S - 16, S - 16);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(snap(x + 8), snap(y + 8), S / 2 - 8, S - 16);
      ctx.strokeStyle = '#5a3a10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + S / 2, y + 8);
      ctx.lineTo(x + S / 2, y + S - 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 8, y + S / 2);
      ctx.lineTo(x + S - 8, y + S / 2);
      ctx.stroke();
      return;
    }
    case TILE.DESK: {
      drawWoodFloor(ctx, tx, ty, x, y);
      const dw = 44;
      const dh = 28;
      const dx = x + 2;
      const dy = y + 10;
      const depth = 8;
      ctx.fillStyle = C.DESK_TOP;
      ctx.fillRect(snap(dx), snap(dy), dw, dh);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(snap(dx + 2), snap(dy + 2), dw - 4, 7);
      ctx.fillStyle = C.DESK_FACE;
      ctx.fillRect(snap(dx), snap(dy + dh), dw, depth);
      ctx.fillStyle = C.DESK_SIDE;
      ctx.beginPath();
      ctx.moveTo(dx + dw, dy);
      ctx.lineTo(dx + dw + depth * 0.7, dy - depth * 0.5);
      ctx.lineTo(dx + dw + depth * 0.7, dy + dh - depth * 0.5);
      ctx.lineTo(dx + dw, dy + dh);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.DESK_LEG;
      [[dx + 4, dy + dh + depth], [dx + dw - 8, dy + dh + depth]].forEach(([lx, ly]) => {
        ctx.fillRect(snap(lx), snap(ly), 4, 12);
      });
      const mx = dx + dw / 2 - 10;
      const my = dy + 2;
      ctx.fillStyle = C.MON_BACK;
      fillRoundRect(ctx, mx, my, 20, 13, 2);
      ctx.fillStyle = C.MON_SCREEN;
      fillRoundRect(ctx, mx + 1, my + 1, 18, 9, 1);
      ctx.fillStyle = C.MON_GLOW;
      fillRoundRect(ctx, mx + 2, my + 2, 13, 4, 1);
      ctx.fillStyle = C.MON_UI;
      ctx.fillRect(snap(mx + 3), snap(my + 8), 10, 1.5);
      ctx.fillStyle = C.MON_AMBIENT;
      ctx.beginPath();
      ctx.ellipse(mx + 10, my + 20, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    case TILE.MEETING_TABLE: {
      drawWoodFloor(ctx, tx, ty, x, y);
      const tw = 44;
      const th = 34;
      const tx0 = x + 2;
      const ty0 = y + 6;
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(tx0 + tw / 2, ty0 + th + 6, tw / 2, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.TABLE_MEET;
      fillRoundRect(ctx, tx0, ty0, tw, th, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      fillRoundRect(ctx, tx0 + 3, ty0 + 3, tw - 6, th * 0.4, 4);
      ctx.fillStyle = C.TABLE_EDGE;
      fillRoundRect(ctx, tx0, ty0 + th - 6, tw, 8, [0, 0, 5, 5]);
      return;
    }
    case TILE.PLANT: {
      drawWoodFloor(ctx, tx, ty, x, y);
      const cx = x + S / 2;
      const cy = y + S / 2;
      ctx.fillStyle = C.POT;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 6);
      ctx.lineTo(cx - 8, cy + 18);
      ctx.lineTo(cx + 8, cy + 18);
      ctx.lineTo(cx + 10, cy + 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = C.POT_D;
      ctx.fillRect(snap(cx - 8), snap(cy + 14), 16, 4);
      const leafData: [number, number][] = [
        [-8, -12], [-12, -5], [-4, -16], [7, -8], [11, -4], [3, -14],
      ];
      leafData.forEach(([lx, ly], i) => {
        ctx.fillStyle = i % 2 ? C.LEAF_1 : C.LEAF_2;
        ctx.beginPath();
        ctx.ellipse(cx + lx, cy + ly, 6, 4, Math.atan2(ly, lx), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = C.LEAF_HI;
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - 13, 3, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    case TILE.DOOR: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = '#4a3020';
      ctx.fillRect(snap(x + 8), snap(y), S - 16, S);
      ctx.fillStyle = '#c8a060';
      ctx.fillRect(snap(x + 10), snap(y + 2), S - 20, S - 4);
      ctx.fillStyle = '#c8a843';
      ctx.beginPath();
      ctx.arc(x + S - 14, y + S / 2, 3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    case TILE.COFFEE: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = C.COFFEE_CTR;
      ctx.fillRect(snap(x + 2), snap(y + 20), S - 4, 24);
      ctx.fillStyle = C.COFFEE_MACH;
      fillRoundRect(ctx, x + 4, y + 2, 30, 20, 4);
      ctx.fillStyle = '#1a2a1a';
      ctx.fillRect(snap(x + 8), snap(y + 8), 12, 8);
      ctx.fillStyle = 'rgba(0,200,100,0.7)';
      ctx.fillRect(snap(x + 10), snap(y + 10), 8, 3);
      return;
    }
    case TILE.WHITEBOARD: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = C.WBOARD_FRAME;
      ctx.fillRect(snap(x + 2), snap(y + 4), S - 4, S - 8);
      ctx.fillStyle = C.WBOARD_SURF;
      ctx.fillRect(snap(x + 4), snap(y + 6), S - 8, S - 16);
      ctx.strokeStyle = 'rgba(50,80,200,0.5)';
      ctx.lineWidth = 1.5;
      [y + 12, y + 18, y + 24].forEach((ly) => {
        ctx.beginPath();
        ctx.moveTo(x + 6, ly);
        ctx.lineTo(x + 34, ly);
        ctx.stroke();
      });
      return;
    }
    case TILE.COUCH: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = C.COUCH_BODY;
      fillRoundRect(ctx, x + 4, y + 14, S - 8, 24, 6);
      ctx.fillStyle = C.COUCH_BACK;
      fillRoundRect(ctx, x + 4, y + 4, S - 8, 14, [6, 6, 0, 0]);
      return;
    }
    case TILE.QUIET_POD: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = '#3a3060';
      fillRoundRect(ctx, x + 2, y + 2, S - 4, S - 4, 8);
      ctx.fillStyle = '#1a1838';
      fillRoundRect(ctx, x + 6, y + 6, S - 12, S - 12, 6);
      ctx.fillStyle = 'rgba(60,140,255,0.4)';
      fillRoundRect(ctx, x + 8, y + 8, S - 16, 8, 4);
      return;
    }
    case TILE.HELP_DESK: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = '#c86030';
      ctx.fillRect(snap(x + 2), snap(y + 16), S - 4, S - 18);
      ctx.fillStyle = '#f0c030';
      fillRoundRect(ctx, x + 8, y + 4, S - 16, 14, 3);
      ctx.font = 'bold 8px Nunito, sans-serif';
      ctx.fillStyle = '#8a3010';
      ctx.textAlign = 'center';
      ctx.fillText('HELP', x + S / 2, y + 13);
      return;
    }
    case TILE.BOOKSHELF: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = '#7a5028';
      ctx.fillRect(snap(x + 2), snap(y + 2), S - 4, S - 4);
      ctx.fillStyle = '#5a3818';
      ctx.fillRect(snap(x + 4), snap(y + 4), S - 8, S - 8);
      const books: [string, number, number, number, number][] = [
        ['#e03030', x + 5, y + 6, 6, 12],
        ['#3030d0', x + 11, y + 5, 7, 13],
        ['#30a030', x + 18, y + 7, 5, 11],
        ['#d09020', x + 23, y + 5, 8, 13],
      ];
      books.forEach(([col, bx, by, bw, bh]) => {
        ctx.fillStyle = col;
        ctx.fillRect(snap(bx), snap(by), bw, bh);
      });
      return;
    }
    case TILE.ANNOUNCEMENT_BOARD: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = '#5a3a18';
      ctx.fillRect(snap(x + 2), snap(y + 4), S - 4, S - 8);
      ctx.fillStyle = '#c8943a';
      ctx.fillRect(snap(x + 4), snap(y + 6), S - 8, S - 14);
      return;
    }
    case TILE.PROJECT_WALL: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = '#3a2818';
      ctx.fillRect(snap(x), snap(y), S, S);
      [['#fef08a', x + 4, y + 4], ['#f9a8d4', x + 22, y + 4], ['#86efac', x + 4, y + 24], ['#a5f3fc', x + 22, y + 24]].forEach(
        ([col, nx, ny]) => {
          ctx.fillStyle = col as string;
          ctx.fillRect(snap(nx as number), snap(ny as number), 16, 16);
        },
      );
      return;
    }
    case TILE.WATER_COOLER: {
      drawWoodFloor(ctx, tx, ty, x, y);
      ctx.fillStyle = '#d0d8e8';
      ctx.fillRect(snap(x + 14), snap(y + 12), 20, 30);
      ctx.fillStyle = 'rgba(100,180,255,0.7)';
      fillRoundRect(ctx, x + 16, y + 4, 16, 12, 4);
      return;
    }
    default:
      drawWoodFloor(ctx, tx, ty, x, y);
  }
}

function zoneTintForId(zoneId: string): string {
  switch (zoneId) {
    case 'lobby':
      return C.CARPET_LOBBY;
    case 'work_desks':
      return C.CARPET_WORK;
    case 'meeting_room':
      return C.CARPET_MEET;
    case 'coffee_corner':
      return C.CARPET_COFF;
    case 'whiteboard':
    case 'project_wall':
      return C.CARPET_BOARD;
    case 'quiet_zone':
      return C.CARPET_QUIET;
    default:
      return C.CARPET_BOARD;
  }
}

function zoneLabelColor(zoneId: string): string {
  switch (zoneId) {
    case 'work_desks':
      return '#6650c8';
    case 'meeting_room':
      return '#2a8246';
    case 'coffee_corner':
      return '#b46414';
    case 'lobby':
      return '#50a0c8';
    case 'quiet_zone':
      return '#2828a0';
    default:
      return '#a03ca0';
  }
}

export function drawZoneOverlay(
  ctx: CanvasRenderingContext2D,
  cam: { x: number; y: number },
  zones: Array<{
    id: string;
    name: string;
    icon: string;
    color: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }>,
  activeZoneId: string | null,
  _animTime: number,
) {
  zones.forEach((zone) => {
    const zx = zone.x * TILE_SIZE - cam.x;
    const zy = zone.y * TILE_SIZE - cam.y;
    const w = zone.width * TILE_SIZE;
    const h = zone.height * TILE_SIZE;

    ctx.fillStyle = zoneTintForId(zone.id);
    ctx.fillRect(zx, zy, w, h);

    ctx.strokeStyle = C.CARPET_EDGE;
    ctx.lineWidth = 2;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(zx + 3, zy + 3, w - 6, h - 6, 10);
      ctx.stroke();
    }

    if (activeZoneId === zone.id) {
      const label = `${zone.icon} ${zone.name.toUpperCase()}`;
      ctx.font = '700 12px Nunito, sans-serif';
      const tw = ctx.measureText(label).width + 16;
      const lx = zx + TILE_SIZE + 8;
      const ly = zy + TILE_SIZE + 8;
      ctx.fillStyle = zoneLabelColor(zone.id);
      fillRoundRect(ctx, lx, ly, tw, 18, 5);
      ctx.strokeStyle = C.STROKE;
      ctx.lineWidth = 1.5;
      strokeRoundRect(ctx, lx, ly, tw, 18, 5);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 8, ly + 10);
      ctx.textBaseline = 'alphabetic';
    }
  });
}

/** Chibi avatar — Office HTML style with white outlines */
export function drawCharacterSprite(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  presence: PlayerPresence,
  isMe: boolean,
  animTime: number,
) {
  const cx = centerX;
  const bob = isMe ? Math.sin(animTime / 900) * 2 : Math.sin(animTime / 1100 + presence.userId.length) * 1.5;
  const cy = centerY + bob;
  const col = isMe ? C.PLAYER_ACCENT : presence.avatarConfig?.color || '#6655ee';
  const skin = presence.avatarConfig?.skinTone || '#f0c890';
  const hair = presence.avatarConfig?.hairColor || '#2a1a08';
  const dir = presence.direction || 'down';
  const speak = presence.isSpeaking;
  const move = presence.isMoving;
  const legSwing = move ? Math.sin(animTime / 120) * 4 : 0;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 26, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const legColor = '#1e1830';
  ctx.fillStyle = legColor;
  fillRoundRect(ctx, cx - 7, cy + 14 + legSwing, 6, 14, [3, 3, 5, 5]);
  ctx.strokeStyle = '#0e0818';
  ctx.lineWidth = 1.2;
  strokeRoundRect(ctx, cx - 7, cy + 14 + legSwing, 6, 14, [3, 3, 5, 5]);
  fillRoundRect(ctx, cx + 1, cy + 14 - legSwing, 6, 14, [3, 3, 5, 5]);
  strokeRoundRect(ctx, cx + 1, cy + 14 - legSwing, 6, 14, [3, 3, 5, 5]);

  const bodyBob = move ? Math.abs(Math.sin(animTime / 120)) * -1.5 : 0;
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 3;
  strokeRoundRect(ctx, cx - 12, cy + 6 + bodyBob, 24, 16, 7);
  ctx.fillStyle = col;
  fillRoundRect(ctx, cx - 12, cy + 6 + bodyBob, 24, 16, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(cx - 10, cy + 7 + bodyBob, 20, 5);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(cx - 14, cy + 12 + bodyBob, 4, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 14, cy + 12 + bodyBob, 4, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0e0818';
  ctx.lineWidth = 1.5;
  strokeRoundRect(ctx, cx - 12, cy + 6 + bodyBob, 24, 16, 7);

  ctx.fillStyle = skin;
  ctx.fillRect(cx - 3, cy + 4 + bodyBob, 6, 5);

  ctx.strokeStyle = 'white';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 11, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 11, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  if (dir !== 'up') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 4);
    ctx.quadraticCurveTo(cx, cy - 3, cx + 12, cy - 4);
    ctx.quadraticCurveTo(cx + 16, cy - 13, cx, cy - 16);
    ctx.quadraticCurveTo(cx - 16, cy - 13, cx - 12, cy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0e0818';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  if (dir !== 'up') {
    const eyeOff = dir === 'left' ? -3 : dir === 'right' ? 3 : 0;
    const lx = cx - 3.5 + eyeOff;
    const rx = cx + 3.5 + eyeOff;
    const ey = cy + 2;
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.ellipse(lx, ey, 3.2, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(rx, ey, 3.2, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.EYE;
    ctx.beginPath();
    ctx.ellipse(lx + eyeOff * 0.3, ey + 0.5, 2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(rx + eyeOff * 0.3, ey + 0.5, 2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100,40,20,0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 3, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  }

  if (speak) {
    const bw = 22;
    const bh = 13;
    const bx = cx - bw / 2;
    const by = cy - 40;
    ctx.fillStyle = 'rgba(34,204,136,0.92)';
    fillRoundRect(ctx, bx, by, bw, bh, 4);
    [0, 1, 2].forEach((i) => {
      const bht = 3 + Math.abs(Math.sin(animTime / 150 + i * 1.3)) * 6;
      ctx.fillStyle = '#fff';
      ctx.fillRect(bx + 4 + i * 6, by + bh / 2 - bht / 2, 3, bht);
    });
  }

  if (isMe) {
    ctx.strokeStyle = C.PLAYER_GLOW;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(cx, cy + 26, 18, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '12px system-ui';
    ctx.fillText('⭐', cx, cy - 18);
  }

  const name = presence.name || 'Player';
  const display = isMe ? `${name.split(' ')[0]} ★` : name.split(' ')[0];
  ctx.font = isMe ? 'bold 9px Nunito, sans-serif' : '8px Nunito, sans-serif';
  const tw = ctx.measureText(display).width + 10;
  ctx.fillStyle = isMe ? 'rgba(200,160,40,0.9)' : 'rgba(0,0,0,0.72)';
  fillRoundRect(ctx, cx - tw / 2, cy - 30, tw, 14, 5);
  ctx.strokeStyle = isMe ? 'rgba(255,220,100,0.9)' : 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  strokeRoundRect(ctx, cx - tw / 2, cy - 30, tw, 14, 5);
  ctx.fillStyle = isMe ? '#1a0a00' : '#ffffff';
  ctx.fillText(display, cx, cy - 20);

  const statusColor = presence.status?.color || C.ONLINE_GREEN;
  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.arc(cx + 10, cy - 23, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx + 10, cy - 23, 3.5, 0, Math.PI * 2);
  ctx.stroke();

  if (presence.isIdle && !speak) {
    ctx.font = '7px Nunito, sans-serif';
    ctx.fillStyle = '#ffcc44';
    ctx.globalAlpha = 0.75;
    ctx.fillText('z z z', cx, cy - 36);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

export function drawLightingPass(
  ctx: CanvasRenderingContext2D,
  playerScreenX: number,
  playerScreenY: number,
  W: number,
  H: number,
) {
  const grad = ctx.createRadialGradient(
    playerScreenX,
    playerScreenY,
    20,
    playerScreenX,
    playerScreenY,
    140,
  );
  grad.addColorStop(0, 'rgba(255,220,160,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

export function drawProximityGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  animTime: number,
) {
  const r = 5 * TILE_SIZE;
  const alpha = 0.06 + Math.sin(animTime / 600) * 0.03;
  ctx.strokeStyle = `rgba(34,204,136,${alpha + 0.08})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.arc(cx + TILE_SIZE / 2, cy + TILE_SIZE / 2, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function lerpPosition(
  userId: string,
  targetX: number,
  targetY: number,
  dt: number,
  cache: Map<string, { x: number; y: number }>,
): { x: number; y: number } {
  let p = cache.get(userId);
  if (!p) {
    p = { x: targetX, y: targetY };
    cache.set(userId, p);
  }
  const speed = Math.min(1, dt * 14);
  p.x += (targetX - p.x) * speed;
  p.y += (targetY - p.y) * speed;
  return { x: p.x, y: p.y };
}
