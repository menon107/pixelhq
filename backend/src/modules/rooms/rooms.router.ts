import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, AuthRequest } from '../../common/guards/auth.guard';
import { AppError } from '../../common/filters/error.filter';

export function roomsRouter(prisma: PrismaClient): Router {
  const router = Router();

  // ---- GET ALL PUBLIC ROOMS ----
  router.get('/', requireAuth, async (_req, res, next) => {
    try {
      const rooms = await prisma.room.findMany({
        where: { isPublic: true },
        include: {
          _count: { select: { presenceSessions: { where: { leftAt: null } } } },
          zones: true,
        },
        orderBy: { name: 'asc' },
      });

      res.json({
        rooms: rooms.map((r) => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          description: r.description,
          maxUsers: r.maxUsers,
          theme: r.theme,
          occupantCount: r._count.presenceSessions,
          zones: r.zones,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  // ---- GET ROOM BY SLUG ----
  router.get('/:slug', requireAuth, async (req, res, next) => {
    try {
      const room = await prisma.room.findUnique({
        where: { slug: req.params.slug },
        include: {
          zones: true,
          announcements: {
            where: {
              OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
            },
            orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
            take: 10,
            include: { author: { select: { name: true, id: true } } },
          },
        },
      });

      if (!room) throw new AppError(404, 'Room not found');

      const mapConfig = room.mapConfigJson;

      res.json({
        room: {
          id: room.id,
          name: room.name,
          slug: room.slug,
          description: room.description,
          maxUsers: room.maxUsers,
          theme: room.theme,
          mapConfig,
          zones: room.zones,
          announcements: room.announcements,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  // ---- GET ROOM ANNOUNCEMENTS ----
  router.get('/:slug/announcements', requireAuth, async (req, res, next) => {
    try {
      const room = await prisma.room.findUnique({ where: { slug: req.params.slug } });
      if (!room) throw new AppError(404, 'Room not found');

      const announcements = await prisma.announcement.findMany({
        where: {
          roomId: room.id,
          OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
        },
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        include: { author: { select: { id: true, name: true } } },
      });

      res.json({ announcements });
    } catch (err) {
      next(err);
    }
  });

  // ---- POST ANNOUNCEMENT (admin only) ----
  router.post('/:slug/announcements', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      if (req.user!.role !== 'admin') throw new AppError(403, 'Admin only');

      const room = await prisma.room.findUnique({ where: { slug: req.params.slug } });
      if (!room) throw new AppError(404, 'Room not found');

      const { title, content, isPinned, expiresAt } = req.body;
      const ann = await prisma.announcement.create({
        data: {
          authorId: req.user!.sub,
          roomId: room.id,
          title: String(title),
          content: String(content),
          isPinned: Boolean(isPinned),
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        },
        include: { author: { select: { id: true, name: true } } },
      });

      res.status(201).json({ announcement: ann });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
