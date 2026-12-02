'use client';
import { useState } from 'react';

const catering = [['tea-coffee', 'Tea & coffee'], ['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner']];
const equipment = [['projector', 'Projector'], ['microphone', 'Microphone'], ['video-conferencing', 'Video conferencing'], ['flipchart', 'Flipchart'], ['sound-system', 'Sound system']];
type Result = { reference?: string; message?: string; error?: string; errors?: Record<string, string> };

export default function ConferenceQuoteForm() {
  const [key] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const payload = {
      idempotencyKey: key, organizerName: data.get('organizerName'), organizerEmail: data.get('organizerEmail'), phone: data.get('phone'),
      eventDate: data.get('eventDate'), startTime: data.get('startTime'), endTime: data.get('endTime'), attendees: Number(data.get('attendees')),
      seatingLayout: data.get('seatingLayout'), catering: data.getAll('catering'), equipment: data.getAll('equipment'),
      overnightRooms: Number(data.get('overnightRooms')), notes: data.get('notes'),
    };
    setBusy(true); setErrors({}); setResult(null);
    try {
      const response = await fetch('/api/conference-enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const body = await response.json() as Result;
      if (!response.ok) { setErrors(body.errors || {}); setResult({ error: body.error || 'Could not send your request.' }); }
      else setResult(body);
    } catch { setResult({ error: 'Could not reach the server. Please try again.' }); }
    finally { setBusy(false); }
  }
  if (result?.reference) return <div className="conference-success" role="status"><h3>Request received</h3><p>Your reference is <strong>{result.reference}</strong>.</p><p>{result.message || 'The Gilmaya Hotel and Suites team will confirm availability and follow up with a quote.'}</p></div>;
  const error = (name: string) => errors[name] && <small className="field-error" role="alert">{errors[name]}</small>;
  return <form className="conference-form" onSubmit={submit}>
    <div className="conference-form-grid">
      <label>Organizer name <input name="organizerName" autoComplete="name" maxLength={120} required />{error('organizerName')}</label>
      <label>Email <input name="organizerEmail" type="email" autoComplete="email" maxLength={254} required />{error('organizerEmail')}</label>
      <label>Phone <span className="optional">optional</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} />{error('phone')}</label>
      <label>Preferred event date <input name="eventDate" type="date" required />{error('eventDate')}</label>
      <label>Start time <input name="startTime" type="time" required />{error('startTime')}</label>
      <label>End time <input name="endTime" type="time" required />{error('endTime')}</label>
      <label>Attendees <input name="attendees" type="number" min="1" max="1000" required />{error('attendees')}</label>
      <label>Overnight rooms needed <input name="overnightRooms" type="number" min="0" max="500" defaultValue="0" required />{error('overnightRooms')}</label>
      <label>Seating layout <select name="seatingLayout" required defaultValue=""><option value="" disabled>Choose a layout</option><option value="theatre">Theatre</option><option value="classroom">Classroom</option><option value="boardroom">Boardroom</option><option value="u-shape">U-shape</option><option value="banquet">Banquet</option><option value="cabaret">Cabaret</option><option value="other">Other / advise me</option></select>{error('seatingLayout')}</label>
    </div>
    <fieldset><legend>Catering needs</legend><div className="conference-options">{catering.map(([value, label]) => <label key={value}><input type="checkbox" name="catering" value={value} /> {label}</label>)}</div>{error('catering')}</fieldset>
    <fieldset><legend>Equipment needs</legend><div className="conference-options">{equipment.map(([value, label]) => <label key={value}><input type="checkbox" name="equipment" value={value} /> {label}</label>)}</div>{error('equipment')}</fieldset>
    <label className="conference-notes">Additional details <span className="optional">optional</span><textarea name="notes" rows={4} maxLength={2000} placeholder="Tell us about your schedule or other requirements" />{error('notes')}</label>
    {result?.error && <p className="conference-form-error" role="alert">{result.error}</p>}
    <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Request a Conference Quote'}</button>
    <p className="conference-fine-print">This requests a quote. Availability and pricing are confirmed by our team.</p>
  </form>;
}
