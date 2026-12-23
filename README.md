# Hanz CCTV

Global public CCTV aggregator + global weather monitoring platform.
Monochrome glassmorphism UI, dual-mode (Cameras / Weather).

This is a **starter scaffold** of the full spec — the design system, data
models, core screens and the backend proxy/cache architecture are wired up
and working end to end. The long tail of features in the spec (map radar
layers, admin dashboard, favorites/recently-viewed, full filter sidebar,
etc.) are stubbed with clear extension points so the project can grow into
the complete spec incrementally.

## Structure

```
hanz-cctv/
├─ apps/
│  ├─ web/   Next.js 15 (App Router) frontend — deploy to Vercel
│  └─ api/   Fastify backend — deploy to Railway
```

## What's implemented

**Frontend (`apps/web`)**
- Design tokens + glassmorphism utility classes + animation keyframes from
  the spec (`globals.css`)
- Fixed glass navbar with Cameras/Weather pill-switch (sliding indicator)
- Hero section with live stat pills
- Camera grid + glass camera card (live badge, hover overlay, category pill)
- Weather current-conditions hero card + metrics grid + hourly strip
- Shared TypeScript types for Camera / Weather payloads
- Data fetched from the API via a thin `lib/api.ts` client (TanStack-Query
  ready — query provider left as a one-file addition, see `lib/api.ts`)

**Backend (`apps/api`)**
- Fastify server with CORS, Helmet, rate-limit, Pino logging
- `GET /health` — `{ status, db, redis, uptime }`
- Weather proxy routes backed by Open-Meteo (current, forecast, hourly,
  air quality, geocode, reverse-geocode) with an in-memory cache layer
  (swap for Redis by implementing the `Cache` interface in `lib/cache.ts`
  against `ioredis` — the TTLs from the spec are already set as constants)
- Camera routes serving from the Prisma schema (list + filter + report)
- Prisma schema matching the spec's data model (Camera, Report, View,
  WeatherCache, SearchLog)

## Running locally

```bash
# install deps in each app
cd apps/api && npm install
cd ../web && npm install

# api: set DATABASE_URL in apps/api/.env, then
cd apps/api
npx prisma migrate dev
npm run dev        # http://localhost:4000

# web (separate terminal)
cd apps/web
npm run dev         # http://localhost:3000, expects NEXT_PUBLIC_API_URL
```

## Deploying

- **Frontend → Vercel**: point a Vercel project at `apps/web`, set
  `NEXT_PUBLIC_API_URL` to the deployed API's URL.
- **Backend → Railway**: point a Railway service at `apps/api`
  (`railway.json` included), attach Railway's Postgres and Redis plugins,
  set `FRONTEND_URL`, `ADMIN_TOKEN`, and (optional) `OPENWEATHER_API_KEY`
  as env vars. `DATABASE_URL`/`REDIS_URL` are auto-injected by the plugins.

## Next steps (not yet built out)

- Map view (Mapbox/Leaflet + CartoDB Dark) with camera + weather overlays
- Lightbox modal, filter sidebar, Fuse.js search, favorites/recently-viewed
  (localStorage)
- Admin dashboard + health-check cron + report-queue review
- HLS/MJPEG stream proxy endpoints (`/api/proxy/*`)
- Historical weather, compare mode, weather alerts banner
