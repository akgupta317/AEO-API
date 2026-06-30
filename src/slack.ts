import type { Lead } from './db'

const WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL ?? ''

export async function notifySlack(lead: Lead): Promise<void> {
  if (!WEBHOOK_URL) {
    console.warn('[slack] SLACK_WEBHOOK_URL not set — skipping notification')
    return
  }

  const payload = {
    text: ':mag: *New AEO Audit Request*',
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '🔍 New AEO Audit Request', emoji: true },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Domain:*\n${lead.domain}` },
          { type: 'mrkdwn', text: `*Email:*\n${lead.email}` },
          { type: 'mrkdwn', text: `*Submitted:*\n${lead.created_at} UTC` },
          { type: 'mrkdwn', text: `*Lead ID:*\n#${lead.id}` },
        ],
      },
      {
        type: 'context',
        elements: [
          { type: 'mrkdwn', text: `IP: ${lead.ip ?? 'unknown'} · via MakeCited AEO API` },
        ],
      },
    ],
  }

  const res = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    console.error(`[slack] Webhook failed: ${res.status} ${await res.text()}`)
  }
}
