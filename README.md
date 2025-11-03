# Nachbar MVP – P2P Lagerflächen-Vermittlung

Eine moderne Plattform zur Vermittlung privater Lagerflächen zwischen Nachbarn.

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TailwindCSS
- TypeScript

**Backend:**
- NestJS
- Prisma ORM
- PostgreSQL (mit PostGIS)
- Redis

**Payments:**
- Stripe Connect (Express Accounts)

**Storage:**
- S3-kompatibel (Hetzner Storage)

**Deployment:**
- Docker
- Hetzner Cloud
- GitHub Actions CI/CD

**Monitoring:**
- Sentry (Error Tracking)
- PostHog (Analytics)

## Projekt-Struktur

```
nachbar-mvp/
├── apps/
│   ├── web/          # Next.js Frontend
│   └── api/          # NestJS Backend
├── packages/
│   ├── ui/           # Shared UI Components
│   └── config/       # Shared Config
├── infra/
│   └── docker/       # Docker Compose Setup
└── package.json      # Root Package
```

## Prerequisites

- Node.js >= 18
- pnpm >= 8
- Docker & Docker Compose
- PostgreSQL (via Docker)
- Redis (via Docker)

## Setup

### 1. Repository klonen & Dependencies installieren

```bash
git clone <your-repo>
cd nachbar-mvp
pnpm install
```

### 2. Docker Container starten

```bash
pnpm docker:up
```

Das startet:
- PostgreSQL (Port 5432) mit PostGIS Extension
- Redis (Port 6379)

### 3. Environment Variables

```bash
cd apps/api
cp .env.example .env
```

Passe `.env` an (siehe `.env.example` für alle Variablen).

### 4. Datenbank Setup

```bash
# Prisma Migration ausführen
pnpm db:migrate

# Prisma Studio öffnen (Optional)
pnpm db:studio
```

### 5. API starten

```bash
cd apps/api
pnpm dev
```

Die API läuft auf: `http://localhost:3001/api/v1`

**Health Check:**
```bash
curl http://localhost:3001/api/v1/health
```

## API Endpoints (MVP)

### Authentication
- `POST /api/v1/auth/signup` - Registrierung
- `POST /api/v1/auth/signin` - Login
- `POST /api/v1/auth/refresh` - Refresh Token
- `POST /api/v1/auth/logout` - Logout

### Users
- `GET /api/v1/users/me` - Aktueller User (Protected)

### Listings (Coming Soon)
- `POST /api/v1/listings` - Listing erstellen
- `GET /api/v1/listings` - Listings suchen
- `GET /api/v1/listings/:id` - Listing Details

### Bookings (Coming Soon)
- `POST /api/v1/bookings` - Buchung erstellen
- `GET /api/v1/bookings/me` - Meine Buchungen

### Reviews (Coming Soon)
- `POST /api/v1/reviews` - Review erstellen
- `GET /api/v1/reviews/:bookingId` - Reviews zu Buchung

## Development Scripts

```bash
# Alle Apps parallel starten
pnpm dev

# Alle Apps builden
pnpm build

# Linting
pnpm lint

# Tests
pnpm test

# Docker Commands
pnpm docker:up    # Container starten
pnpm docker:down  # Container stoppen

# Database Commands
pnpm db:migrate  # Prisma Migration
pnpm db:studio   # Prisma Studio öffnen
```

## Datenbank Schema

Siehe `apps/api/prisma/schema.prisma` für das vollständige Schema.

**Hauptmodelle:**
- `User` - Benutzer (mit KYC-Status, Stripe-Integration)
- `Listing` - Lagerflächen-Angebote
- `Booking` - Buchungen
- `Review` - Bewertungen
- `RefreshToken` - JWT Refresh Tokens

## Nächste Schritte

1. ✅ Backend Setup (Auth, Prisma, Docker)
2. ⏳ Frontend Setup (Next.js, TailwindCSS)
3. ⏳ Listings CRUD
4. ⏳ Geo-Suche (MapLibre)
5. ⏳ Stripe Connect Integration
6. ⏳ File Upload (S3)
7. ⏳ Admin Dashboard

## Lizenz

Proprietär - Alle Rechte vorbehalten