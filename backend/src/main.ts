import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { PrismaClient } from '@prisma/client';

import { logger } from './config/logger';
import { authRouter } from './modules/auth/auth.router';
import { usersRouter } from './modules/users/users.router';
import { roomsRouter } from './modules/rooms/rooms.router';
import { presenceRouter } from './modules/presence/presence.router';
import { chatRouter } from './modules/chat/chat.router';
import { notificationsRouter } from './modules/notifications/notifications.router';
import { adminRouter } from './modules/admin/admin.router';
import { zonesRouter } from './modules/zones/zones.router';
import { PresenceService } from './modules/presence/presence.service';
import { OfficeGateway } from './gateways/office.gateway';
import { errorHandler } from './common/filters/error.filter';

function getCorsOrigin(): boolean | string | string[] {
  if (
    process.env.CORS_ALLOW_ALL === 'true' ||
    process.env.CORS_ORIGINS === '*'
  ) {
    return true;
  }
  const raw = process.env.CORS_ORIGINS || process.env.FRONTEND_URL || 'http://localhost:3000';
  const origins = raw.split(',').map((o) => o.trim()).filter(Boolean);
  return origins.length === 1 ? origins[0] : origins;
}

async function bootstrap() {
  const app = express();
  const httpServer = createServer(app);

  // ---- CORS ----
  const corsOptions = {
    origin: getCorsOrigin(),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  };

  // ---- SOCKET.IO ----
  const io = new SocketIOServer(httpServer, {
    cors: corsOptions,
    pingTimeout: 60_000,
    pingInterval: 25_000,
    transports: ['websocket', 'polling'],
  });

  // ---- PRISMA ----
  const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

  await prisma.$connect();
  logger.info('Database connected');

  // ---- MIDDLEWARE ----
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
  }

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 mins
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/', limiter);

  // Auth rate limit (stricter)
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { error: 'Too many auth attempts. Try again later.' },
  });
  app.use('/api/auth/', authLimiter);

  // ---- HEALTH CHECK ----
  app.get('/health', async (_req, res) => {
    let database: 'connected' | 'disconnected' = 'disconnected';
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = 'connected';
    } catch {
      res.status(503).json({
        status: 'error',
        database,
        timestamp: new Date().toISOString(),
      });
      return;
    }
    res.json({
      status: 'ok',
      database,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0',
    });
  });

  // ---- ROUTES ----
  const apiPrefix = '/api/v1';

  app.use(`${apiPrefix}/auth`, authRouter(prisma));
  app.use(`${apiPrefix}/users`, usersRouter(prisma));
  app.use(`${apiPrefix}/rooms`, roomsRouter(prisma));
  app.use(`${apiPrefix}/presence`, presenceRouter(prisma));
  app.use(`${apiPrefix}/chat`, chatRouter(prisma));
  app.use(`${apiPrefix}/notifications`, notificationsRouter(prisma));
  app.use(`${apiPrefix}/admin`, adminRouter(prisma));
  app.use(`${apiPrefix}/zones`, zonesRouter(prisma));

  // ---- 404 ----
  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  // ---- ERROR HANDLER ----
  app.use(errorHandler);

  // ---- GATEWAY ----
  const presenceService = new PresenceService(prisma);
  const officeGateway = new OfficeGateway(io, prisma, presenceService);
  officeGateway.initialize();

  // ---- GRACEFUL SHUTDOWN ----
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    await prisma.$disconnect();
    httpServer.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // ---- START ----
  const PORT = parseInt(process.env.PORT || '4000', 10);
  const HOST = process.env.HOST || '0.0.0.0';

  httpServer.listen(PORT, HOST, () => {
    logger.info(`🚀 PixelHQ server running on http://${HOST}:${PORT}`);
    logger.info(`📡 WebSocket ready`);
    logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
