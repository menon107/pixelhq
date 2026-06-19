# PixelHQ — Real-time 2D Virtual Office

A production-ready 2D virtual office platform. Walk around a pixel-art office, see your teammates live, chat when you're nearby, hold meetings, and set statuses — all in real-time.

---

## Screenshots

```
┌─────────────┬──────────────────────────────────────┬──────────────┐
│ People      │                                      │ Zone         │
│ Sidebar     │     2D Office Canvas (WASD to move)  │ Right Panel  │
│             │                                      │              │
│  Alex Chen  │  ████████████████████████████████    │ 💻 Work Desk │
│  🟢 Avail   │  █    [💻]  [💻]  🧑 Alex      █    │              │
│             │  █                          █    █    │ 👥 2 here    │
│  Maya Patel │  █         🧑 Maya  ─ ─ ─  █    █    │              │
│  🎧 Focus   │  █                          █    █    │ Features:    │
│             │  █ ┌──Meeting Room──┐        █    █    │ focus_mode   │
│  Jake Wilson│  █ │ 🧑 Jake       │        █    █    │              │
│  🎤 Present │  █ │ 🧑 Sofia      │        █    █    │              │
└─────────────┴──────────────────────────────────────┴──────────────┘
```

---

## Features

- **Real-time multiplayer** — See team members move around live via Socket.IO
- **Proximity detection** — Chat, wave, and voice-activate when you walk near someone
- **Status system** — 11 preset statuses + custom emoji/text
- **Meeting rooms** — Enter zones to hold group conversations
- **Whiteboard** — Sticky notes in collaborative zones
- **Notifications** — @mentions, waves, announcements
- **Announcement bar** — Pinned admin announcements
- **Admin dashboard** — User management, stats, activity
- **Profile settings** — Customize avatar color, headline, department
- **Minimap** — Toggle M to see the full office map
- **JWT auth** — Access + refresh token rotation

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | Next.js 14, TypeScript, Tailwind    |
| UI         | shadcn/ui, Framer Motion, Radix UI  |
| State      | Zustand (persisted)                 |
| Backend    | Express, TypeScript, Socket.IO      |
| Database   | PostgreSQL, Prisma ORM              |
| Auth       | JWT (RS256), Argon2 hashing         |
| Voice      | WebRTC (architecture hooks ready)   |
| Maps       | HTML5 Canvas (custom 2D engine)     |

---

## Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 9
- **PostgreSQL** ≥ 14 (or Docker)
- **Git**

---

## Quick Start (Local Development)

### 1. Clone the repository

```bash
git clone https://github.com/yourname/pixelhq.git
cd pixelhq
```

### 2. Start PostgreSQL with Docker (recommended)

```bash
docker-compose up -d postgres
```

Or use an existing PostgreSQL instance and update `DATABASE_URL` below.

### 3. Configure backend environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL="postgresql://postgres:password@localhost:5432/pixelhq_dev?schema=public"
JWT_ACCESS_SECRET=your-64-char-random-secret
JWT_REFRESH_SECRET=your-other-64-char-random-secret
FRONTEND_URL=http://localhost:3000
```

Generate secure JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Configure frontend environment

```bash
cd ../frontend
cp .env.example .env.local
```

`frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

### 5. Install dependencies

```bash
# From root
cd ..
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 6. Set up the database

```bash
cd backend

# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed with demo data
npm run db:seed
```

### 7. Start development servers

In two terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

**Or use the root concurrently script:**
```bash
# From root
npm install  # installs concurrently
npm run dev
```

### 8. Open the app

```
http://localhost:3000
```

---

## Demo Accounts

| Role   | Email                  | Password     |
|--------|------------------------|--------------|
| Admin  | admin@pixelhq.dev      | Admin1234!   |
| User   | alex@pixelhq.dev       | Password1!   |
| User   | maya@pixelhq.dev       | Password1!   |
| User   | jake@pixelhq.dev       | Password1!   |
| User   | sofia@pixelhq.dev      | Password1!   |
| User   | liam@pixelhq.dev       | Password1!   |
| User   | emma@pixelhq.dev       | Password1!   |

Open multiple browser tabs to simulate multiple users!

---

## Office Controls

| Key / Action          | Effect                         |
|-----------------------|--------------------------------|
| `W` / `↑`            | Move up                        |
| `S` / `↓`            | Move down                      |
| `A` / `←`            | Move left                      |
| `D` / `→`            | Move right                     |
| `M`                   | Toggle minimap                 |
| Swipe (mobile)        | Move avatar                    |
| Click avatar          | Wave at that person            |

---

## Project Structure

```
pixelhq/
├── shared/                   # Shared types, constants, utils
│   ├── types/index.ts        # All TypeScript interfaces
│   ├── constants/index.ts    # Tile types, status presets, map config
│   └── utils/index.ts        # Distance, zone detection, helpers
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma     # Full database schema
│   │   └── seed.ts           # Seed script with demo data
│   └── src/
│       ├── main.ts           # Express + Socket.IO bootstrap
│       ├── config/           # Logger, JWT
│       ├── common/           # Auth guards, error filters
│       ├── gateways/
│       │   └── office.gateway.ts  # All Socket.IO event handlers
│       └── modules/
│           ├── auth/         # Login, register, refresh
│           ├── users/        # Profile, avatar, status
│           ├── rooms/        # Room data, announcements
│           ├── presence/     # In-memory presence service
│           ├── chat/         # Messages, reactions
│           ├── notifications/# Notification CRUD
│           ├── zones/        # Zone data, sticky notes
│           └── admin/        # Admin stats and user management
│
├── frontend/
│   └── src/
│       ├── app/              # Next.js 14 app router pages
│       │   ├── page.tsx      # Landing page
│       │   ├── (auth)/       # Login, register
│       │   ├── office/       # Main game view
│       │   ├── admin/        # Admin dashboard
│       │   └── settings/     # User settings
│       ├── components/
│       │   ├── office/       # Canvas, proximity indicator, banner
│       │   ├── topbar/       # Navigation bar
│       │   ├── sidebar/      # People directory sidebar
│       │   ├── panels/       # Zone, voice, feed, chat panels
│       │   ├── modals/       # Status modal, zone modal
│       │   ├── minimap/      # Minimap overlay
│       │   └── ui/           # Toast/Toaster components
│       ├── hooks/
│       │   ├── use-socket.ts      # Socket.IO client + all WS events
│       │   └── use-game-engine.ts # Canvas rendering + movement
│       ├── store/
│       │   ├── auth.store.ts      # Zustand auth state
│       │   └── office.store.ts    # Zustand office state
│       └── lib/
│           └── api-client.ts      # Typed HTTP client
│
├── docker-compose.yml        # PostgreSQL + Redis for local dev
├── package.json              # Root monorepo scripts
└── README.md
```

---

## API Reference

### Auth
| Method | Endpoint               | Description          |
|--------|------------------------|----------------------|
| POST   | `/api/v1/auth/register` | Create account      |
| POST   | `/api/v1/auth/login`    | Login               |
| POST   | `/api/v1/auth/refresh`  | Rotate tokens       |
| POST   | `/api/v1/auth/logout`   | Revoke refresh token|
| GET    | `/api/v1/auth/me`       | Get current user    |

### Users
| Method | Endpoint                   | Description       |
|--------|----------------------------|-------------------|
| GET    | `/api/v1/users`            | List all users    |
| GET    | `/api/v1/users/:id`        | Get user by ID    |
| PATCH  | `/api/v1/users/me/profile` | Update profile    |
| PATCH  | `/api/v1/users/me/avatar`  | Update avatar     |
| PATCH  | `/api/v1/users/me/status`  | Update status     |

### Rooms & Zones
| Method | Endpoint                           | Description          |
|--------|------------------------------------|----------------------|
| GET    | `/api/v1/rooms`                    | List rooms           |
| GET    | `/api/v1/rooms/:slug`              | Get room + map       |
| GET    | `/api/v1/rooms/:slug/announcements`| Get announcements    |
| POST   | `/api/v1/rooms/:slug/announcements`| Create announcement  |
| GET    | `/api/v1/zones/:id/notes`          | Get sticky notes     |
| POST   | `/api/v1/zones/:id/notes`          | Add sticky note      |
| DELETE | `/api/v1/zones/:zoneId/notes/:id`  | Delete sticky note   |

### Chat
| Method | Endpoint                        | Description        |
|--------|---------------------------------|--------------------|
| GET    | `/api/v1/chat/rooms/:id/messages` | Message history  |
| DELETE | `/api/v1/chat/messages/:id`     | Delete message     |
| POST   | `/api/v1/chat/messages/:id/reactions` | React to msg  |

### WebSocket Events

**Client → Server:**
```
join_room        { roomId }
move_player      { position, direction, isMoving }
update_status    { status }
send_message     { roomId, content, zoneId? }
speaking_start
speaking_stop
typing_start
typing_stop
wave_at          { targetUserId }
voice_signal     { targetUserId, signal, type }
ping_presence
```

**Server → Client:**
```
room_state       { room, players, messages, announcements }
player_joined    { player }
player_left      { userId }
player_moved     { userId, position, direction, isMoving, zoneId }
status_updated   { userId, status }
message_received { message }
nearby_users     { nearbyUsers }
speaking_started { userId }
speaking_stopped { userId }
notification_received { ... }
wave_received    { fromUserId, fromName }
voice_signal     { fromUserId, signal, type }
```

---

## Production Deployment

### Environment Variables (Production)

**Backend:**
```env
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://user:pass@your-pg-host:5432/pixelhq_prod
JWT_ACCESS_SECRET=<64-char-secret>
JWT_REFRESH_SECRET=<64-char-secret>
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
FRONTEND_URL=https://your-domain.com
LOG_LEVEL=info
```

**Frontend:**
```env
NEXT_PUBLIC_API_URL=https://api.your-domain.com
NEXT_PUBLIC_WS_URL=https://api.your-domain.com
```

### Deploy to Railway (Recommended)

1. Push to GitHub
2. Create Railway project → "Deploy from GitHub"
3. Add PostgreSQL plugin
4. Set env vars from above
5. Railway auto-detects `npm run build` and `npm run start`

### Deploy to Render

**Backend service:**
```
Build: cd backend && npm install && npm run build
Start: cd backend && npm run db:migrate:prod && npm start
```

**Frontend (Static Site or Web Service):**
```
Build: cd frontend && npm install && npm run build
Start: cd frontend && npm start
```

### Deploy with Docker

```dockerfile
# Dockerfile.backend
FROM node:20-alpine
WORKDIR /app
COPY shared/ ./shared/
COPY backend/ ./backend/
RUN cd backend && npm ci && npm run build
WORKDIR /app/backend
RUN npx prisma generate
CMD ["node", "dist/main.js"]
```

```bash
docker build -f Dockerfile.backend -t pixelhq-backend .
docker run -p 4000:4000 --env-file backend/.env pixelhq-backend
```

### Nginx Reverse Proxy

```nginx
server {
    listen 443 ssl;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

The `proxy_set_header Upgrade/Connection` lines are required for WebSocket support.

---

## Database Management

```bash
cd backend

# View database in browser GUI
npm run db:studio

# Create new migration
npx prisma migrate dev --name your_migration_name

# Apply migrations in production
npm run db:migrate:prod

# Reset + reseed (dev only!)
npm run db:reset

# Regenerate Prisma client after schema change
npm run db:generate
```

---

## Extending the Office Map

The office map is defined in `shared/constants/index.ts` → `generateMainOfficeMap()`.

To add a new tile type:
1. Add it to the `TILE` enum
2. Add its collision behavior to `BLOCKING_TILES` if needed
3. Add rendering logic in `frontend/src/hooks/use-game-engine.ts` → `drawTile()`

To add a new zone:
```typescript
// In generateMainOfficeMap() → zones array:
{
  id: 'my_zone',
  name: 'My Zone',
  icon: '🎪',
  color: '#f59e0b',
  type: 'social',
  x: 5, y: 10,        // top-left tile position
  width: 8, height: 6, // in tiles
  maxOccupants: 12,
  description: 'A new collaborative zone.',
  features: ['voice_chat', 'sticky_notes'],
}
```

---

## Troubleshooting

**`Cannot connect to database`**
- Make sure Docker is running: `docker-compose up -d postgres`
- Check DATABASE_URL in backend/.env
- Try: `psql -U postgres -h localhost -p 5432 -d pixelhq_dev`

**`WebSocket connection failed`**  
- Ensure NEXT_PUBLIC_WS_URL matches the backend port
- Check CORS: FRONTEND_URL in backend/.env must match `localhost:3000`
- In production, ensure Nginx/proxy forwards WebSocket `Upgrade` headers

**`Cannot find module '@shared/*'`**
- Run `cd backend && npm install` to ensure ts-node-dev resolves paths
- Check that `tsconfig.json` paths include `@shared/*`

**`Prisma: Environment variable not found`**
- Confirm `.env` (not `.env.example`) exists in `backend/`
- Run `npx prisma generate` after any schema changes

**Players not appearing on canvas**  
- Check browser console for WebSocket errors
- Confirm backend is running on port 4000
- Open two different browser tabs with different user accounts

---

## License

MIT — use freely, commercially or personally.

---

## Credits

Built with Next.js, Express, Socket.IO, Prisma, Tailwind CSS, Framer Motion, and a lot of pixel math.
