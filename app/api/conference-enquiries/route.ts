import { NextResponse } from 'next/server';
import { validateConferenceEnquiry } from '@/lib/conference-enquiry';

import { saveConferenceEnquiry } from '@/lib/conference-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') || 0) > 16_384) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
  let input: unknown;
  try {
    const body = await request.text();
    if (Buffer.byteLength(body) > 16_384) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    input = JSON.parse(body);
  } catch { return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 }); }
  const { value, errors } = validateConferenceEnquiry(input);
  if (!value) return NextResponse.json({ error: 'Please correct the highlighted fields.', errors }, { status: 400 });
  try {
    const saved = await saveConferenceEnquiry(value);
    if ('conflict' in saved) return NextResponse.json({ error: 'This form was changed after submission. Please reload and try again.' }, { status: 409 });
    return NextResponse.json({ reference: saved.reference, duplicate: saved.duplicate, message: 'Your request has been saved. The Gilmaya Hotel and Suites team will confirm availability and follow up with a quote.' }, { status: saved.duplicate ? 200 : 201, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    console.error('Conference enquiry storage failed');
    return NextResponse.json({ error: 'We could not save your request. Please try again later.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
