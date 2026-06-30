# aeo-api — Claude Context

## Project Overview

Backend API for **MakeCited** — a $1 AEO (Answer Engine Optimization) audit service. Captures domain + email submissions from the marketing site, stores them in SQLite, and fires a Slack notification for each new lead.

**Public URL**: `https://api.makecited.com`
**Frontend repo**: `github.com/akgupta317/AEO` (makecited.com)

## Tech Stack

- Node.js 20 / Express 4 / TypeScript 5
- SQLite via `better-sqlite3`
- Slack Incoming Webhook
- PM2 for process management (process name: `aeo-api`)

## Project Structure

```
aeo-api/
├── src/
│   ├── index.ts        # Express server, routes, error handler
│   ├── db.ts           # SQLite schema + insert/query helpers
│   └── slack.ts        # Slack webhook notification
├── .env                # Secrets — NOT in git
├── .env.example        # Template for .env
├── ecosystem.config.js # PM2 config — reads .env via dotenv
├── tsconfig.json
└── .github/workflows/
    └── deploy.yml      # CI/CD — auto deploys on push to main
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/submit` | Save domain + email + IP, fire Slack notification |
| `GET` | `/api/leads` | List all captured leads |
| `GET` | `/health` | Health check |

## Environment Variables (.env)

```
PORT=4000
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
CORS_ORIGIN=https://makecited.com
DB_PATH=./leads.db
```

## Infrastructure

- **Server**: `164.68.106.103`
- **Deployed to**: `/opt/aeo-api/` on the server
- **nginx config**: `/etc/nginx/sites-available/aeo-api` (proxies 443 → 4000)
- **SSL**: Cloudflare wildcard cert `*.makecited.com`
- **DNS**: Cloudflare A record `api` → `164.68.106.103` (proxied)

## Development

```bash
npm install
cp .env.example .env   # fill in values
npm run dev            # ts-node-dev with hot reload
```

## Deployment Rules

**All deployments go through GitHub Actions — never manually from the server.**

Push to `main` triggers `.github/workflows/deploy.yml` which:
1. Builds TypeScript on the CI runner
2. rsyncs files to `/opt/aeo-api/` (excludes `.env` and `leads.db`)
3. SSHes into the server → `npm ci` + `npm run build` + `pm2 restart`

The `.env` and `leads.db` files live only on the server and are never touched by CI.

## SQLite Schema

```sql
CREATE TABLE leads (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  domain     TEXT    NOT NULL,
  email      TEXT    NOT NULL,
  ip         TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
```
