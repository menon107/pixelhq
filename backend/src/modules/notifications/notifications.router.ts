import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, AuthRequest } from '../../common/guards/auth.guard';

export function notificationsRouter(prisma: PrismaClient): Router {
  const router = Router();

  // ---- GET MY NOTIFICATIONS ----
  router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const limit = Math.min(parseInt(String(req.query.limit || '30')), 100);
      const unreadOnly = req.query.unreadOnly === 'true';

      const notifications = await prisma.notification.findMany({
        where: {
          userId: req.user!.sub,
          ...(unreadOnly ? { isRead: false } : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      const unreadCount = await prisma.notification.count({
        where: { userId: req.user!.sub, isRead: false },
      });

      res.json({ notifications, unreadCount });
    } catch (err) {
      next(err);
    }
  });

  // ---- MARK AS READ ----
  router.patch('/:id/read', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      await prisma.notification.updateMany({
        where: { id: req.params.id, userId: req.user!.sub },
        data: { isRead: true },
      });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // ---- MARK ALL READ ----
  router.patch('/read-all', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      await prisma.notification.updateMany({
        where: { userId: req.user!.sub, isRead: false },
        data: { isRead: true },
      });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // ---- DELETE NOTIFICATION ----
  router.delete('/:id', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      await prisma.notification.deleteMany({
        where: { id: req.params.id, userId: req.user!.sub },
      });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
