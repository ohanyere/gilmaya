import { listConferenceEnquiries } from '@/lib/conference-store';
import { staffAuthorized } from '@/lib/staff-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function escape(value: unknown) { return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!); }
export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'" };
  if (!staffAuthorized(request)) return new Response('Staff sign-in required.', { status: 401, headers: { ...headers, 'WWW-Authenticate': 'Basic realm="Gilmaya Hotel and Suites staff"' } });
  try {
    const rows = await listConferenceEnquiries();
    const cards = rows.map(row => `<article><h2>${escape(row.reference)}</h2><p><strong>Organizer:</strong> ${escape(row.organizer_name)} · <a href="mailto:${escape(row.organizer_email)}">${escape(row.organizer_email)}</a>${row.phone ? ` · ${escape(row.phone)}` : ''}</p><p><strong>Event:</strong> ${escape(row.event_date)}, ${escape(row.start_time)}–${escape(row.end_time)} · ${escape(row.attendees)} attendees · ${escape(row.seating_layout)} layout · ${escape(row.overnight_rooms)} overnight rooms</p><p><strong>Catering:</strong> ${escape(JSON.parse(String(row.catering)).join(', ') || 'None requested')} · <strong>Equipment:</strong> ${escape(JSON.parse(String(row.equipment)).join(', ') || 'None requested')}</p>${row.notes ? `<p><strong>Notes:</strong> ${escape(row.notes)}</p>` : ''}<small>Received ${escape(row.created_at.toISOString())}</small></article>`).join('');
    return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Conference enquiries · Gilmaya Hotel and Suites staff</title><style>body{font:16px Arial,sans-serif;background:#f7f5f0;color:#242b2b;margin:0;padding:30px;line-height:1.6}main{max-width:960px;margin:auto}h1,h2{font-family:Georgia,serif;font-weight:400}article{background:white;border:1px solid #dedbd3;padding:22px;margin:18px 0}h2{margin:0 0 12px}p{margin:8px 0}small{color:#6c7270}a{color:#71572e}</style></head><body><main><h1>Conference enquiries</h1><p>${rows.length} saved request${rows.length === 1 ? '' : 's'} shown. Staff should confirm availability and follow up with a quote.</p>${cards || '<p>No enquiries yet.</p>'}</main></body></html>`, { headers });
  } catch { console.error('Staff inbox storage failed'); return new Response('Inbox unavailable.', { status: 503, headers }); }
}
