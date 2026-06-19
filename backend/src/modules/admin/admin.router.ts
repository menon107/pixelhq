import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin, AuthRequest } from '../../common/guards/auth.guard';
import { z } from 'zod';
import { AppError } from '../../common/filters/error.filter';

export function adminRouter(prisma: PrismaClient): Router {
  const router = Router();
  router.use(requireAuth, requireAdmin);

  // ---- DASHBOARD STATS ----
  router.get('/stats', async (_req, res, next) => {
    try {
      const [totalUsers, activeUsers, totalMessages, totalRooms] = await Promise.all([
        prisma.user.count({ where: { isActive: true } }),
        prisma.presenceSession.count({ where: { leftAt: null } }),
        prisma.message.count({ where: { isDeleted: false } }),
        prisma.room.count(),
      ]);

      res.json({ stats: { totalUsers, activeUsers, totalMessages, totalRooms } });
    } catch (err) {
      next(err);
    }
  });

  // ---- LIST ALL USERS ----
  router.get('/users', async (req, res, next) => {
    try {
      const { search, page = '1', limit = '20' } = req.query;
      const skip = (parseInt(String(page)) - 1) * parseInt(String(limit));

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where: search ? { name: { contains: String(search), mode: 'insensitive' } } : {},
          include: { profile: true, avatar: true, status: true },
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(String(limit)),
        }),
        prisma.user.count(),
      ]);

      res.json({ users: users.map(({ passwordHash, ...u }) => u), total, page: parseInt(String(page)) });
    } catch (err) {
      next(err);
    }
  });

  // ---- UPDATE USER ROLE ----
  router.patch('/users/:id/role', async (req: AuthRequest, res, next) => {
    try {
      const { role } = z.object({ role: z.enum(['admin', 'member', 'guest']) }).parse(req.body);
      if (req.params.id === req.user!.sub) throw new AppError(400, 'Cannot change your own role');

      const updated = await prisma.user.update({
        where: { id: req.params.id },
        data: { role },
      });
      res.json({ id: updated.id, role: updated.role });
    } catch (err) {
      next(err);
    }
  });

  // ---- DEACTIVATE USER ----
  router.patch('/users/:id/deactivate', async (req: AuthRequest, res, next) => {
    try {
      if (req.params.id === req.user!.sub) throw new AppError(400, 'Cannot deactivate yourself');

      await prisma.user.update({
        where: { id: req.params.id },
        data: { isActive: false },
      });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // ---- GET ACTIVITY LOGS ----
  router.get('/activity', async (_req, res, next) => {
    try {
      const logs = await prisma.activityLog.findMany({
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });
      res.json({ logs });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
