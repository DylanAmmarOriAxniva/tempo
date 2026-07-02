# Tempo — Personal Scheduler PWA

Asisten hidup berbasis AI untuk mahasiswa aktif. PWA yang bisa diinstall di HP dan desktop.

## Fitur

- **AI Energy-Aware Planner** — saran slot waktu terbaik berdasarkan pola energi
- **AI Balance Checker** — analisis komposisi waktu mingguan
- **AI Burnout Early Warning** — deteksi jadwal terlalu padat
- **Jadwal Terkunci vs Fleksibel** — `is_locked` (constraint mutlak) + `priority_level` (1–5)
- **Energy Tracking** — rating energi setelah aktivitas
- **Dashboard Statistik** — chart komposisi waktu, tren energi, burnout history
- **Tier Free / Premium / Premium+**
- **PWA** — installable, offline-capable, mobile-first

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend PWA | Next.js 15 + TypeScript + Tailwind CSS |
| PWA | Serwist (service worker + manifest) |
| Backend API | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js (Google OAuth) |
| AI | OpenAI GPT-4o / Claude API + Rule Engine |
| Charts | Recharts |

## Quick Start

### 1. Clone & install

```bash
cd tempo
npm install
```

### 2. Setup environment

```bash
cp .env.example .env
```

Isi `.env` dengan:
- `DATABASE_URL` — PostgreSQL connection string
- `NEXTAUTH_SECRET` — random string (`openssl rand -base64 32`)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — dari Google Cloud Console
- `OPENAI_API_KEY` atau `ANTHROPIC_API_KEY` — untuk fitur AI

### 3. Start database

```bash
docker compose up -d
```

### 4. Setup database schema

```bash
npm run db:push
npm run db:seed    # optional: data demo
```

### 5. Run dev server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

### 6. Install sebagai PWA

- **Chrome/Edge**: Menu → "Install Tempo" / icon install di address bar
- **Safari iOS**: Share → "Add to Home Screen"

## Struktur Project

```
tempo/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Demo data
├── public/
│   ├── manifest.json      # PWA manifest
│   └── icons/             # App icons
├── src/
│   ├── app/               # Next.js App Router pages
│   │   ├── api/           # REST API endpoints
│   │   ├── dashboard/     # Home screen
│   │   ├── calendar/      # Weekly calendar
│   │   ├── schedule/new/  # Create schedule (lock/priority)
│   │   ├── stats/         # Statistics dashboard
│   │   ├── settings/      # Settings & subscription
│   │   └── onboarding/    # First-time setup
│   ├── components/        # React components
│   │   ├── ui/            # Base UI (Button, Card, Input...)
│   │   ├── layout/        # BottomNav, AppHeader
│   │   ├── schedule/      # ScheduleForm, ActivityCard
│   │   ├── energy/        # EnergyRating
│   │   ├── ai/            # AIActions
│   │   └── stats/         # StatsDashboard
│   ├── lib/
│   │   ├── ai/            # AI orchestrator (3 features)
│   │   ├── conflict-resolver.ts  # Lock/priority logic
│   │   ├── auth.ts        # NextAuth config
│   │   └── prisma.ts      # Database client
│   └── types/             # TypeScript types
├── docker-compose.yml     # PostgreSQL + Redis
└── package.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/schedules` | List / create schedules |
| GET/PATCH/DELETE | `/api/schedules/:id` | CRUD single schedule |
| GET/POST | `/api/energy-logs` | Energy tracking |
| POST/GET | `/api/ai` | AI features (planner, balance, burnout) |
| GET/POST/PATCH | `/api/user` | Profile, onboarding, stats |
| GET/PATCH | `/api/burnout-warnings` | Burnout alerts |

## Sistem Lock & Priority

Saat membuat jadwal, user ditanya: **"Bisa digeser?"**

| Toggle | `is_locked` | `priority_level` | Perilaku AI |
|--------|-------------|-------------------|-------------|
| Tidak (locked) | `true` | 5 (max) | Constraint mutlak — tidak pernah disentuh |
| Ya (flexible) | `false` | 1–5 (user set) | Bisa digeser; yang priority rendah digeser duluan saat konflik |

## Subscription Tiers

| Feature | Free | Premium | Premium+ |
|---------|------|---------|----------|
| AI recommendations/week | 3 | 10 | Unlimited |
| Balance Checker | - | ✓ | ✓ |
| Burnout Warning | - | ✓ | ✓ |
| Stats history | 14 days | 90 days | 365 days |
| Google Calendar sync | - | Read | Read + Write |

## Deploy

```bash
npm run build
npm start
```

Recommended hosting: **Vercel** (Next.js native) + **Supabase** (PostgreSQL).

## License

Private — Tempo App
