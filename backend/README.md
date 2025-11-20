# Home Energy Optimizer - Backend

Fastify + TypeScript backend powering auth, realtime, and recommendation endpoints.

## Quickstart

1. Copy env
```bash
cp .env.example .env
```
2. Install deps
```bash
npm install
```
3. Dev
```bash
npm run dev
```
4. Open docs at http://localhost:4000/docs

## Configuration
- Supabase URL and keys are required for authenticated routes.
- External API keys are optional for demo; fallback seeds used if missing.

## Scripts
- `dev` start dev server with tsx
- `build` compile TypeScript
- `start` run compiled server
- `seed` seed demo data (TBD)
