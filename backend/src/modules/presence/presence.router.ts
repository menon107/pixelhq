import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, AuthRequest } from '../../common/guards/auth.guard';

export function presenceRouter(_prisma: PrismaClient): Router {
  const router = Router();

  // Note: Most presence is handled via WebSocket.
  // This REST endpoint is for fallback/status checks.

  router.get('/room/:roomId', requireAuth, async (_req: AuthRequest, res) => {
    res.json({ message: 'Use WebSocket for real-time presence data' });
  });

  return router;
}
