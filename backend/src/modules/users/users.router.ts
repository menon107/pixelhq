import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../../common/guards/auth.guard';
import { AppError } from '../../common/filters/error.filter';

const updateProfileSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  headline: z.string().max(100).optional(),
  department: z.string().max(50).optional(),
  bio: z.string().max(500).optional(),
  timezone: z.string().optional(),
  linkedinUrl: z.string().url().nullable().optional(),
  githubUrl: z.string().url().nullable().optional(),
  pronouns: z.string().max(30).nullable().optional(),
  location: z.string().max(100).nullable().optional(),
});

const updateAvatarSchema = z.object({
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  skinTone: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  hairColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  outfit: z.string().optional(),
});

const updateStatusSchema = z.object({
  statusType: z.enum(['available','in_meeting','deep_work','on_break','do_not_disturb','away','reviewing','coding','debugging','presenting','afk']),
  text: z.string().max(100),
  emoji: z.string().max(10),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  isCustom: z.boolean().optional().default(false),
  expiresAt: z.string().datetime().nullable().optional(),
});

export function usersRouter(prisma: PrismaClient): Router {
  const router = Router();

  // ---- GET ALL USERS (for directory) ----
  router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const { search, department } = req.query;
      const users = await prisma.user.findMany({
        where: {
          isActive: true,
          ...(search ? { name: { contains: String(search), mode: 'insensitive' } } : {}),
          ...(department
            ? { profile: { department: { contains: String(department), mode: 'insensitive' } } }
            : {}),
        },
        include: { profile: true, avatar: true, status: true },
        orderBy: { name: 'asc' },
      });

      res.json({ users: users.map(sanitizeUser) });
    } catch (err) {
      next(err);
    }
  });

  // ---- GET USER BY ID ----
  router.get('/:id', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.params.id },
        include: { profile: true, avatar: true, status: true },
      });

      if (!user || !user.isActive) throw new AppError(404, 'User not found');

      res.json({ user: sanitizeUser(user) });
    } catch (err) {
      next(err);
    }
  });

  // ---- UPDATE MY PROFILE ----
  router.patch('/me/profile', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const body = updateProfileSchema.parse(req.body);
      const userId = req.user!.sub;

      if (body.name) {
        await prisma.user.update({ where: { id: userId }, data: { name: body.name } });
      }

      const { name, ...profileData } = body;

      const updated = await prisma.profile.update({
        where: { userId },
        data: profileData,
      });

      res.json({ profile: updated });
    } catch (err) {
      next(err);
    }
  });

  // ---- UPDATE MY AVATAR ----
  router.patch('/me/avatar', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const body = updateAvatarSchema.parse(req.body);
      const updated = await prisma.avatar.update({
        where: { userId: req.user!.sub },
        data: body,
      });
      res.json({ avatar: updated });
    } catch (err) {
      next(err);
    }
  });

  // ---- UPDATE MY STATUS ----
  router.patch('/me/status', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const body = updateStatusSchema.parse(req.body);
      const userId = req.user!.sub;

      const updated = await prisma.userStatus.upsert({
        where: { userId },
        update: {
          statusType: body.statusType,
          text: body.text,
          emoji: body.emoji,
          color: body.color,
          isCustom: body.isCustom,
          expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        },
        create: {
          userId,
          statusType: body.statusType,
          text: body.text,
          emoji: body.emoji,
          color: body.color,
          isCustom: body.isCustom,
          expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        },
      });

      res.json({ status: updated });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

function sanitizeUser(user: any) {
  const { passwordHash, ...rest } = user;
  return rest;
}
