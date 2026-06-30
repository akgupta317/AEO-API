# AEO API

Backend API for MakeCited AEO audit — Express/TypeScript/SQLite.

## Endpoints
- `POST /api/submit` — capture domain + email, notify Slack
- `GET /api/leads` — list all leads
- `GET /health` — health check

## Setup
Copy `.env.example` to `.env` and fill in values, then `npm run dev`.

