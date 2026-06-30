import 'dotenv/config'
import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import { insertLead, getAllLeads } from './db'
import { notifySlack } from './slack'

const app = express()
const PORT = Number(process.env.PORT ?? 4000)

app.use(express.json())
app.use(cors({ origin: process.env.CORS_ORIGIN ?? '*' }))

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', ts: new Date().toISOString() })
})

// ── Submit lead ───────────────────────────────────────────────────────────────
app.post('/api/submit', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { domain, email } = req.body as { domain?: string; email?: string }

    // Basic validation
    if (!domain || typeof domain !== 'string' || domain.trim() === '') {
      res.status(400).json({ error: 'domain is required' })
      return
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ error: 'valid email is required' })
      return
    }

    const cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, '')
    const cleanEmail  = email.trim().toLowerCase()

    const ip =
      (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ??
      req.socket.remoteAddress ??
      null

    const lead = insertLead(cleanDomain, cleanEmail, ip)

    // Fire Slack notification (non-blocking — don't let it fail the response)
    notifySlack(lead).catch((err) =>
      console.error('[slack] Notification error:', err)
    )

    res.status(201).json({ ok: true, id: lead.id })
  } catch (err) {
    next(err)
  }
})

// ── List leads (internal/admin) ───────────────────────────────────────────────
app.get('/api/leads', (_req: Request, res: Response, next: NextFunction) => {
  try {
    const leads = getAllLeads()
    res.json({ count: leads.length, leads })
  } catch (err) {
    next(err)
  }
})

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[error]', err)
  res.status(500).json({ error: 'internal server error' })
})

app.listen(PORT, () => {
  console.log(`[aeo-api] Running on http://localhost:${PORT}`)
  console.log(`[aeo-api] SQLite DB: ${process.env.DB_PATH ?? './leads.db'}`)
  console.log(`[aeo-api] Slack: ${process.env.SLACK_WEBHOOK_URL ? 'configured' : 'NOT SET'}`)
})
