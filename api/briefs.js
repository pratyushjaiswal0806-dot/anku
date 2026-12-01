// Vercel serverless function: stores submitted briefs and serves them to /admin.
//
// Required env vars (set in Vercel project settings):
//   BRIEFS_SHEET_URL  – URL of the deployed Google Apps Script web app (see scripts/apps-script/Code.gs)
//   BRIEFS_SECRET     – shared secret; must match SECRET in the Apps Script project
//   ADMIN_PASSWORD    – password required to read briefs on /admin
import { timingSafeEqual } from 'node:crypto';

const MAX = { name: 200, brand: 200, email: 200, services: 500, timeline: 200, message: 5000 };

function clean(value, max) {
  return String(value ?? '').trim().slice(0, max);
}

function safeEqual(a, b) {
  const ab = Buffer.from(String(a ?? ''));
  const bb = Buffer.from(String(b ?? ''));
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const { BRIEFS_SHEET_URL, BRIEFS_SECRET, ADMIN_PASSWORD } = process.env;
  if (!BRIEFS_SHEET_URL || !BRIEFS_SECRET) {
    return res.status(500).json({ error: 'briefs storage is not configured' });
  }

  if (req.method === 'POST') {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    // Honeypot: real visitors never fill this hidden field. Pretend success.
    if (body.website) return res.status(201).json({ ok: true });
    const brief = {
      submittedAt: new Date().toISOString(),
      name: clean(body.name, MAX.name),
      brand: clean(body.brand, MAX.brand),
      email: clean(body.email, MAX.email),
      services: clean(body.services, MAX.services),
      timeline: clean(body.timeline, MAX.timeline),
      message: clean(body.message, MAX.message),
    };
    if (!brief.name || !brief.email) {
      return res.status(400).json({ error: 'name and email are required' });
    }

    try {
      const r = await fetch(BRIEFS_SHEET_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: BRIEFS_SECRET, action: 'append', brief }),
      });
      const data = await r.json();
      if (!r.ok || data.error) throw new Error(data.error || `sheet responded ${r.status}`);
      return res.status(201).json({ ok: true });
    } catch (err) {
      console.error('brief save failed', err);
      return res.status(502).json({ error: 'could not save brief' });
    }
  }

  if (req.method === 'GET') {
    if (!ADMIN_PASSWORD || !safeEqual(req.headers['x-admin-password'], ADMIN_PASSWORD)) {
      return res.status(401).json({ error: 'unauthorized' });
    }
    try {
      const url = new URL(BRIEFS_SHEET_URL);
      url.searchParams.set('secret', BRIEFS_SECRET);
      url.searchParams.set('action', 'list');
      const r = await fetch(url);
      const data = await r.json();
      if (!r.ok || data.error) throw new Error(data.error || `sheet responded ${r.status}`);
      return res.status(200).json(data);
    } catch (err) {
      console.error('brief read failed', err);
      return res.status(502).json({ error: 'could not load briefs' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'method not allowed' });
}
