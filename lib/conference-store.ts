import { createHash, randomBytes } from 'node:crypto';
import { Pool } from 'pg';
import type { ConferenceEnquiry } from './conference-enquiry';

let pool: Pool | undefined;

function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required');
  return pool ??= new Pool({ connectionString, max: 3, connectionTimeoutMillis: 5000, allowExitOnIdle: true });
}

export async function saveConferenceEnquiry(value: ConferenceEnquiry) {
  const { idempotencyKey, ...payload } = value;
  const payloadHash = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const reference = `G-CQ-${day}-${randomBytes(8).toString('hex').toUpperCase()}`;
  const db = database();
  const inserted = await db.query(
    `INSERT INTO conference_enquiries (
       reference, idempotency_key, payload_hash, organizer_name, organizer_email, phone,
       event_date, start_time, end_time, attendees, seating_layout, catering, equipment,
       overnight_rooms, notes
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
     ON CONFLICT (idempotency_key) DO NOTHING RETURNING reference`,
    [reference, idempotencyKey, payloadHash, value.organizerName, value.organizerEmail,
      value.phone, value.eventDate, value.startTime, value.endTime, value.attendees,
      value.seatingLayout, JSON.stringify(value.catering), JSON.stringify(value.equipment),
      value.overnightRooms, value.notes],
  );
  if (inserted.rowCount) return { reference, duplicate: false };

  const { rows: [existing] } = await db.query<{ reference: string; payload_hash: string }>(
    'SELECT reference, payload_hash FROM conference_enquiries WHERE idempotency_key = $1',
    [idempotencyKey],
  );
  if (!existing) throw new Error('Existing enquiry could not be read');
  return existing.payload_hash === payloadHash
    ? { reference: existing.reference, duplicate: true }
    : { conflict: true };
}

export async function listConferenceEnquiries() {
  const { rows } = await database().query(
    `SELECT reference, organizer_name, organizer_email, phone, event_date, start_time,
       end_time, attendees, seating_layout, catering, equipment, overnight_rooms, notes, created_at
     FROM conference_enquiries ORDER BY created_at DESC, reference DESC LIMIT 200`,
  );
  return rows;
}
