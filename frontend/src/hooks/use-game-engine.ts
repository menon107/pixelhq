'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useOfficeStore } from '@/store/office.store';
import { generateMainOfficeMap, BLOCKING_TILES } from '@shared/constants';
import type { PlayerPresence, Direction } from '@shared/types';
import { getPlayerZone } from '@shared/utils';
import {
  TILE_SIZE,
  C,
  drawWorldTile,
  drawCharacterSprite,
  drawZoneOverlay,
  drawLightingPass,
  drawProximityGlow,
  lerpPosition,
} from '@/lib/canvas-renderer';

const MOVE_SPEED = 2.8;
const MOVE_THROTTLE_MS = 50;

interface GameEngineProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onMove: (pos: { x: number; y: number }, dir: Direction, isMoving: boolean) => void;
}

export function useGameEngine({ canvasRef, onMove }: GameEngineProps) {
  const keysRef = useRef<Set<string>>(new Set());
  const animRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const lastMoveEmitRef = useRef<number>(0);
  const cameraRef = useRef({ x: 0, y: 0 });
  const playerPosRef = useRef({ x: 7.5, y: 14.5 });
  const playerDirRef = useRef<Direction>('down');
  const interpCache = useRef(new Map<string, { x: number; y: number }>());

  const mapConfig = generateMainOfficeMap();

  const canWalk = useCallback((x: number, y: number): boolean => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || iy >= mapConfig.tiles.length || ix >= (mapConfig.tiles[0]?.length ?? 0))
      return false;
    const tile = mapConfig.tiles[iy]?.[ix] ?? 1;
    return !BLOCKING_TILES.has(tile as never);
  }, [mapConfig]);

  const updateCamera = useCallback(
    (canvasW: number, canvasH: number) => {
      const pos = playerPosRef.current;
      let cx = pos.x * TILE_SIZE - canvasW / 2;
      let cy = pos.y * TILE_SIZE - canvasH / 2;
      cx = Math.max(0, Math.min(mapConfig.width * TILE_SIZE - canvasW, cx));
      cy = Math.max(0, Math.min(mapConfig.height * TILE_SIZE - canvasH, cy));
      cameraRef.current = { x: cx, y: cy };
    },
    [mapConfig.width, mapConfig.height],
  );

  const render = useCallback(
    (ts: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = false;

      const dt = Math.min((ts - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = ts;

      const { myPresence, players, nearbyUsers, activeZoneId } = useOfficeStore.getState();

      const keys = keysRef.current;
      let dx = 0,
        dy = 0;
      if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) dx -= 1;
      if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) dx += 1;
      if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) dy -= 1;
      if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) dy += 1;

      const isMoving = dx !== 0 || dy !== 0;

      if (isMoving) {
        const len = Math.sqrt(dx * dx + dy * dy);
        dx /= len;
        dy /= len;
        const speed = MOVE_SPEED * dt;
        const pos = playerPosRef.current;
        const nx = pos.x + dx * speed;
        const ny = pos.y + dy * speed;

        if (canWalk(nx, pos.y))
          playerPosRef.current.x = Math.max(0.5, Math.min(mapConfig.width - 0.5, nx));
        if (canWalk(pos.x, ny))
          playerPosRef.current.y = Math.max(0.5, Math.min(mapConfig.height - 0.5, ny));

        if (Math.abs(dx) > Math.abs(dy)) {
          playerDirRef.current = dx < 0 ? 'left' : 'right';
        } else {
          playerDirRef.current = dy < 0 ? 'up' : 'down';
        }

        if (ts - lastMoveEmitRef.current > MOVE_THROTTLE_MS) {
          lastMoveEmitRef.current = ts;
          onMove({ ...playerPosRef.current }, playerDirRef.current, true);
          const zone = getPlayerZone(playerPosRef.current, mapConfig.zones);
          useOfficeStore.getState().setActiveZone(zone?.id ?? null);
        }
      } else if (ts - lastMoveEmitRef.current > MOVE_THROTTLE_MS * 2) {
        lastMoveEmitRef.current = ts;
        onMove({ ...playerPosRef.current }, playerDirRef.current, false);
      }

      const W = canvas.width;
      const H = canvas.height;
      updateCamera(W, H);
      const cam = cameraRef.current;

      ctx.fillStyle = C.CANVAS_BG;
      ctx.fillRect(0, 0, W, H);

      const startX = Math.max(0, Math.floor(cam.x / TILE_SIZE));
      const endX = Math.min(mapConfig.width, Math.ceil((cam.x + W) / TILE_SIZE));
      const startY = Math.max(0, Math.floor(cam.y / TILE_SIZE));
      const endY = Math.min(mapConfig.height, Math.ceil((cam.y + H) / TILE_SIZE));

      for (let y = startY; y < endY; y++) {
        for (let x = startX; x < endX; x++) {
          drawWorldTile(
            ctx,
            mapConfig.tiles[y]?.[x] ?? 0,
            x,
            y,
            x * TILE_SIZE - cam.x,
            y * TILE_SIZE - cam.y,
          );
        }
      }

      const currentZone = getPlayerZone(playerPosRef.current, mapConfig.zones);
      drawZoneOverlay(ctx, cam, mapConfig.zones, currentZone?.id ?? activeZoneId, ts);

      const playerScreenX = playerPosRef.current.x * TILE_SIZE - cam.x;
      const playerScreenY = playerPosRef.current.y * TILE_SIZE - cam.y;

      if (nearbyUsers.length > 0) {
        drawProximityGlow(ctx, playerScreenX, playerScreenY, ts);
      }

      for (const [, p] of players) {
        const ip = lerpPosition(p.userId, p.position.x, p.position.y, dt, interpCache.current);
        const sx = ip.x * TILE_SIZE - cam.x;
        const sy = ip.y * TILE_SIZE - cam.y;
        if (sx > -TILE_SIZE && sx < W + TILE_SIZE && sy > -TILE_SIZE && sy < H + TILE_SIZE) {
          drawCharacterSprite(ctx, sx, sy, p, false, ts);
        }
      }

      if (myPresence) {
        const myP: PlayerPresence = {
          ...myPresence,
          position: playerPosRef.current,
          direction: playerDirRef.current,
          isMoving,
        };
        drawCharacterSprite(ctx, playerScreenX, playerScreenY, myP, true, ts);
      }

      drawLightingPass(ctx, playerScreenX + TILE_SIZE / 2, playerScreenY + TILE_SIZE / 2, W, H);

      animRef.current = requestAnimationFrame(render);
    },
    [canWalk, updateCamera, onMove, mapConfig, canvasRef],
  );

  const spawnPlayer = useCallback((presence: PlayerPresence) => {
    playerPosRef.current = { ...presence.position };
    playerDirRef.current = presence.direction;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [canvasRef]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      keysRef.current.add(e.key);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    let startX = 0,
      startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      startX = e.touches[0]?.clientX ?? 0;
      startY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const dx = (e.touches[0]?.clientX ?? startX) - startX;
      const dy = (e.touches[0]?.clientY ?? startY) - startY;
      const DEAD = 12;
      keysRef.current.clear();
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx < -DEAD) keysRef.current.add('ArrowLeft');
        if (dx > DEAD) keysRef.current.add('ArrowRight');
      } else {
        if (dy < -DEAD) keysRef.current.add('ArrowUp');
        if (dy > DEAD) keysRef.current.add('ArrowDown');
      }
    };
    const onTouchEnd = () => keysRef.current.clear();
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  useEffect(() => {
    lastTimeRef.current = performance.now();
    animRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animRef.current);
  }, [render]);

  const drawMinimap = useCallback(
    (minimapCanvas: HTMLCanvasElement) => {
      const mctx = minimapCanvas.getContext('2d');
      if (!mctx) return;

      const { players } = useOfficeStore.getState();
      const mw = minimapCanvas.width;
      const mh = minimapCanvas.height;
      const scaleX = mw / mapConfig.width;
      const scaleY = mh / mapConfig.height;

      mctx.fillStyle = C.CANVAS_BG;
      mctx.fillRect(0, 0, mw, mh);

      for (let y = 0; y < mapConfig.height; y++) {
        for (let x = 0; x < mapConfig.width; x++) {
          const t = mapConfig.tiles[y]?.[x] ?? 0;
          const checker = (x + y) % 2;
          mctx.fillStyle =
            t === 1 ? C.WALL_BASE : t === 2 ? C.DESK_TOP : checker ? C.FLOOR_A : C.FLOOR_B;
          mctx.fillRect(x * scaleX, y * scaleY, scaleX + 0.5, scaleY + 0.5);
        }
      }

      mapConfig.zones.forEach((z) => {
        mctx.strokeStyle = z.color + '80';
        mctx.lineWidth = 0.5;
        mctx.strokeRect(z.x * scaleX, z.y * scaleY, z.width * scaleX, z.height * scaleY);
      });

      for (const [, p] of players) {
        mctx.fillStyle = p.avatarConfig?.color || C.PLAYER_ACCENT;
        mctx.fillRect(p.position.x * scaleX - 1, p.position.y * scaleY - 1, 3, 3);
      }

      mctx.fillStyle = '#ffcc44';
      mctx.fillRect(
        playerPosRef.current.x * scaleX - 1.5,
        playerPosRef.current.y * scaleY - 1.5,
        4,
        4,
      );
    },
    [mapConfig],
  );

  return { spawnPlayer, drawMinimap, playerPosRef, cameraRef };
}
