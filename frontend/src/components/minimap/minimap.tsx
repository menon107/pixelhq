'use client';

import { useRef, useEffect } from 'react';
import { useGameEngine } from '@/hooks/use-game-engine';
import { useSocket } from '@/hooks/use-socket';
import type { Direction } from '@shared/types';

export function Minimap() {
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const dummyCanvasRef = useRef<HTMLCanvasElement>(null);
  const { sendMove } = useSocket();
  const { drawMinimap } = useGameEngine({
    canvasRef: dummyCanvasRef as React.RefObject<HTMLCanvasElement>,
    onMove: (pos, dir: Direction, isMoving) => sendMove(pos, dir, isMoving),
  });

  useEffect(() => {
    const canvas = minimapRef.current;
    if (!canvas) return;

    const interval = setInterval(() => {
      drawMinimap(canvas);
    }, 200);

    return () => clearInterval(interval);
  }, [drawMinimap]);

  return (
    <div className="game-panel overflow-hidden shadow-2xl mt-4">
      <span className="game-panel-tag game-panel-tag-gold">Map</span>
      <canvas
        ref={minimapRef}
        width={160}
        height={120}
        className="block border-t-2 border-sos-panel-dk"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
