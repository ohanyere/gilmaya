import { DatabaseSync } from 'node:sqlite';
import { Client } from 'pg';

const [source] = process.argv.slice(2);
if (!source || !process.env.DATABASE_URL) {
  throw new Error('Provide the SQLite backup path and DATABASE_URL');
}
const columns = [
  'reference', 'idempotency_key', 'payload_hash', 'organizer_name', 'organizer_email',
  'phone', 'event_date', 'start_time', 'end_time', 'attendees', 'seating_layout',
  'catering', 'equipment', 'overnight_rooms', 'notes', 'created_at',
];
const sqlite = new DatabaseSync(source, { readOnly: true });
const db = new Client({ connectionString: process.env.DATABASE_URL });
let connected = false;
try {
  await db.connect();
  connected = true;
  await db.query('BEGIN');
  await db.query("SET LOCAL TIME ZONE 'UTC'");
  let scanned = 0;
  let inserted = 0;
  for (const row of sqlite.prepare(`SELECT ${columns.join(', ')} FROM conference_enquiries`).iterate()) {
    const values = columns.map(column => row[column]);
    const result = await db.query(
      `INSERT INTO conference_enquiries (${columns.join(', ')})
       VALUES (${columns.map((_, i) => `$${i + 1}`).join(', ')})
       ON CONFLICT DO NOTHING`,
      values,
    );
    if (result.rowCount === 0) {
      const { rows } = await db.query(
        `SELECT 1 FROM conference_enquiries WHERE ${columns.map((column, i) => `${column} = $${i + 1}`).join(' AND ')}`,
        values,
      );
      if (!rows.length) throw new Error(`Conflicting destination record for ${row.reference}`);
    }
    inserted += result.rowCount;
    scanned++;
  }
  await db.query('COMMIT');
  console.log(`Verified ${scanned} source records. Imported ${inserted} new records.`);
} catch (error) {
  if (connected) await db.query('ROLLBACK');
  throw error;
} finally {
  sqlite.close();
  await db.end();
}
