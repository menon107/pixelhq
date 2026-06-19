import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../../common/guards/auth.guard';
import { AppError } from '../../common/filters/error.filter';

const stickyNoteSchema = z.object({
  content: z.string().min(1).max(200).trim(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().default('#fef08a'),
  posX: z.number().optional().default(0),
  posY: z.number().optional().default(0),
});

export function zonesRouter(prisma: PrismaClient): Router {
  const router = Router();

  // ---- GET ZONE DETAILS ----
  router.get('/:id', requireAuth, async (req, res, next) => {
    try {
      const zone = await prisma.zone.findUnique({
        where: { id: req.params.id },
        include: {
          stickyNotes: {
            include: { author: { select: { id: true, name: true } } },
            orderBy: { createdAt: 'asc' },
          },
          messages: {
            where: { isDeleted: false },
            include: { sender: { include: { avatar: true } } },
            orderBy: { createdAt: 'desc' },
            take: 20,
          },
        },
      });

      if (!zone) throw new AppError(404, 'Zone not found');

      res.json({ zone });
    } catch (err) {
      next(err);
    }
  });

  // ---- GET STICKY NOTES ----
  router.get('/:id/notes', requireAuth, async (req, res, next) => {
    try {
      const notes = await prisma.stickyNote.findMany({
        where: { zoneId: req.params.id },
        include: { author: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'asc' },
      });
      res.json({ notes });
    } catch (err) {
      next(err);
    }
  });

  // ---- CREATE STICKY NOTE ----
  router.post('/:id/notes', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const body = stickyNoteSchema.parse(req.body);
      const zone = await prisma.zone.findUnique({ where: { id: req.params.id } });
      if (!zone) throw new AppError(404, 'Zone not found');

      const note = await prisma.stickyNote.create({
        data: {
          zoneId: zone.id,
          authorId: req.user!.sub,
          content: body.content,
          color: body.color,
          posX: body.posX,
          posY: body.posY,
        },
        include: { author: { select: { id: true, name: true } } },
      });

      res.status(201).json({ note });
    } catch (err) {
      next(err);
    }
  });

  // ---- DELETE STICKY NOTE ----
  router.delete('/:zoneId/notes/:noteId', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const note = await prisma.stickyNote.findUnique({ where: { id: req.params.noteId } });
      if (!note) throw new AppError(404, 'Note not found');

      if (note.authorId !== req.user!.sub && req.user!.role !== 'admin') {
        throw new AppError(403, 'Cannot delete this note');
      }

      await prisma.stickyNote.delete({ where: { id: note.id } });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
