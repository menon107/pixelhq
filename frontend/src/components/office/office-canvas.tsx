'use client';

import { useRef, useEffect, useCallback } from 'react';
import { useGameEngine } from '@/hooks/use-game-engine';
import { useOfficeStore } from '@/store/office.store';
import { useSocket } from '@/hooks/use-socket';
import type { Direction } from '@shared/types';

export function OfficeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { sendMove } = useSocket();
  const { myPresence } = useOfficeStore();
  const { spawnPlayer } = useGameEngine({
    canvasRef,
    onMove: (pos, dir: Direction, isMoving) => sendMove(pos, dir, isMoving),
  });

  // Spawn player when presence is loaded
  useEffect(() => {
    if (myPresence) {
      spawnPlayer(myPresence);
    }
  }, [myPresence?.userId]);

  return (
    <canvas
      ref={canvasRef}
      id="game-canvas"
      className="w-full h-full block"
      style={{ imageRendering: 'auto' }}
    />
  );
}
