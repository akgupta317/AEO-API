import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = process.env.DB_PATH ?? './leads.db'

const db = new Database(path.resolve(DB_PATH))

db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    domain    TEXT    NOT NULL,
    email     TEXT    NOT NULL,
    ip        TEXT,
    created_at TEXT   NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_leads_email  ON leads(email);
  CREATE INDEX IF NOT EXISTS idx_leads_domain ON leads(domain);
`)

export interface Lead {
  id: number
  domain: string
  email: string
  ip: string | null
  created_at: string
}

const insertStmt = db.prepare<[string, string, string | null]>(
  `INSERT INTO leads (domain, email, ip) VALUES (?, ?, ?)`
)

export function insertLead(domain: string, email: string, ip: string | null): Lead {
  const result = insertStmt.run(domain, email, ip)
  return db
    .prepare<[number], Lead>('SELECT * FROM leads WHERE id = ?')
    .get(result.lastInsertRowid as number)!
}

export function getAllLeads(): Lead[] {
  return db.prepare<[], Lead>('SELECT * FROM leads ORDER BY created_at DESC').all()
}

export default db
