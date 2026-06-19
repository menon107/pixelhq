import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../../common/guards/auth.guard';
import { AppError } from '../../common/filters/error.filter';

const sendMessageSchema = z.object({
  content: z.string().min(1).max(2000).trim(),
  type: z.enum(['text', 'emote']).optional().default('text'),
  zoneId: z.string().optional(),
});

export function chatRouter(prisma: PrismaClient): Router {
  const router = Router();

  // ---- GET ROOM MESSAGES ----
  router.get('/rooms/:roomId/messages', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const { roomId } = req.params;
      const limit = Math.min(parseInt(String(req.query.limit || '50')), 100);
      const before = req.query.before ? new Date(String(req.query.before)) : undefined;
      const zoneId = req.query.zoneId ? String(req.query.zoneId) : undefined;

      const messages = await prisma.message.findMany({
        where: {
          roomId,
          isDeleted: false,
          ...(zoneId ? { zoneId } : { zoneId: null }),
          ...(before ? { createdAt: { lt: before } } : {}),
        },
        include: {
          sender: {
            include: { avatar: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      res.json({
        messages: messages.reverse().map(formatMessage),
        hasMore: messages.length === limit,
      });
    } catch (err) {
      next(err);
    }
  });

  // ---- DELETE MESSAGE ----
  router.delete('/messages/:id', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const message = await prisma.message.findUnique({ where: { id: req.params.id } });
      if (!message) throw new AppError(404, 'Message not found');

      const isOwner = message.senderId === req.user!.sub;
      const isAdmin = req.user!.role === 'admin';

      if (!isOwner && !isAdmin) throw new AppError(403, 'Cannot delete this message');

      await prisma.message.update({ where: { id: message.id }, data: { isDeleted: true } });
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // ---- ADD REACTION ----
  router.post('/messages/:id/reactions', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const { emoji } = z.object({ emoji: z.string().max(10) }).parse(req.body);
      const message = await prisma.message.findUnique({ where: { id: req.params.id } });
      if (!message) throw new AppError(404, 'Message not found');

      const reactions: any[] = Array.isArray(message.reactions) ? message.reactions as any[] : [];
      const existing = reactions.find((r: any) => r.emoji === emoji);

      if (existing) {
        if (existing.userIds.includes(req.user!.sub)) {
          existing.userIds = existing.userIds.filter((id: string) => id !== req.user!.sub);
          existing.count = existing.userIds.length;
        } else {
          existing.userIds.push(req.user!.sub);
          existing.count++;
        }
      } else {
        reactions.push({ emoji, count: 1, userIds: [req.user!.sub] });
      }

      const updated = await prisma.message.update({
        where: { id: message.id },
        data: { reactions: reactions.filter((r: any) => r.count > 0) },
      });

      res.json({ reactions: updated.reactions });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

function formatMessage(msg: any) {
  return {
    id: msg.id,
    senderId: msg.senderId,
    senderName: msg.sender.name,
    senderAvatar: msg.sender.avatar,
    roomId: msg.roomId,
    zoneId: msg.zoneId,
    content: msg.content,
    type: msg.type,
    reactions: msg.reactions,
    createdAt: msg.createdAt.toISOString(),
  };
}
