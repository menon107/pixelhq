import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getRefreshExpiresAt,
} from '../../config/jwt';
import { requireAuth, AuthRequest } from '../../common/guards/auth.guard';
import { AppError } from '../../common/filters/error.filter';
import { DEFAULT_STATUS, DEFAULT_AVATAR } from '../../../../shared/constants';

const registerSchema = z.object({
  name: z.string().min(2).max(50).trim(),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).max(128).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain uppercase, lowercase, and a number',
  ),
});

const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export function authRouter(prisma: PrismaClient): Router {
  const router = Router();

  // ---- REGISTER ----
  router.post('/register', async (req, res, next) => {
    try {
      const body = registerSchema.parse(req.body);

      const existing = await prisma.user.findUnique({ where: { email: body.email } });
      if (existing) throw new AppError(409, 'An account with this email already exists');

      const passwordHash = await argon2.hash(body.password);

      const user = await prisma.user.create({
        data: {
          email: body.email,
          name: body.name,
          passwordHash,
          role: 'member',
          isVerified: true, // skip email verification for dev
          profile: {
            create: {
              headline: '',
              department: '',
              bio: '',
            },
          },
          avatar: {
            create: { ...DEFAULT_AVATAR },
          },
          status: {
            create: {
              statusType: 'available',
              text: DEFAULT_STATUS.text,
              emoji: DEFAULT_STATUS.emoji,
              color: DEFAULT_STATUS.color,
            },
          },
        },
        include: { profile: true, avatar: true, status: true },
      });

      const tokenPayload = { sub: user.id, email: user.email, role: user.role };
      const accessToken = signAccessToken(tokenPayload);
      const refreshToken = signRefreshToken(tokenPayload);

      await prisma.refreshToken.create({
        data: {
          userId: user.id,
          token: refreshToken,
          expiresAt: getRefreshExpiresAt(),
        },
      });

      res.status(201).json({
        accessToken,
        refreshToken,
        user: sanitizeUser(user),
      });
    } catch (err) {
      next(err);
    }
  });

  // ---- LOGIN ----
  router.post('/login', async (req, res, next) => {
    try {
      const body = loginSchema.parse(req.body);

      const user = await prisma.user.findUnique({
        where: { email: body.email },
        include: { profile: true, avatar: true, status: true },
      });

      if (!user || !user.isActive) {
        throw new AppError(401, 'Invalid email or password');
      }

      const valid = await argon2.verify(user.passwordHash, body.password);
      if (!valid) throw new AppError(401, 'Invalid email or password');

      const tokenPayload = { sub: user.id, email: user.email, role: user.role };
      const accessToken = signAccessToken(tokenPayload);
      const refreshToken = signRefreshToken(tokenPayload);

      await prisma.refreshToken.create({
        data: {
          userId: user.id,
          token: refreshToken,
          expiresAt: getRefreshExpiresAt(),
        },
      });

      // Log activity
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: 'login',
          ip: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });

      res.json({
        accessToken,
        refreshToken,
        user: sanitizeUser(user),
      });
    } catch (err) {
      next(err);
    }
  });

  // ---- REFRESH TOKEN ----
  router.post('/refresh', async (req, res, next) => {
    try {
      const { refreshToken } = refreshSchema.parse(req.body);

      const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
      if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
        throw new AppError(401, 'Invalid or expired refresh token');
      }

      const payload = verifyRefreshToken(refreshToken);

      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        include: { profile: true, avatar: true, status: true },
      });

      if (!user || !user.isActive) throw new AppError(401, 'User not found');

      // Rotate tokens
      await prisma.refreshToken.update({
        where: { id: stored.id },
        data: { revokedAt: new Date() },
      });

      const newTokenPayload = { sub: user.id, email: user.email, role: user.role };
      const newAccessToken = signAccessToken(newTokenPayload);
      const newRefreshToken = signRefreshToken(newTokenPayload);

      await prisma.refreshToken.create({
        data: {
          userId: user.id,
          token: newRefreshToken,
          expiresAt: getRefreshExpiresAt(),
        },
      });

      res.json({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        user: sanitizeUser(user),
      });
    } catch (err) {
      next(err);
    }
  });

  // ---- LOGOUT ----
  router.post('/logout', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const { refreshToken } = z.object({ refreshToken: z.string().optional() }).parse(req.body);

      if (refreshToken) {
        await prisma.refreshToken.updateMany({
          where: { token: refreshToken, userId: req.user!.sub },
          data: { revokedAt: new Date() },
        });
      }

      res.json({ message: 'Logged out successfully' });
    } catch (err) {
      next(err);
    }
  });

  // ---- ME ----
  router.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.sub },
        include: { profile: true, avatar: true, status: true },
      });

      if (!user) throw new AppError(404, 'User not found');

      res.json({ user: sanitizeUser(user) });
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
