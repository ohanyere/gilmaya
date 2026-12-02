import { dayValue, todayLocal } from './booking';

export const seatingLayouts = ['theatre', 'classroom', 'boardroom', 'u-shape', 'banquet', 'cabaret', 'other'] as const;
export const cateringOptions = ['tea-coffee', 'breakfast', 'lunch', 'dinner'] as const;
export const equipmentOptions = ['projector', 'microphone', 'video-conferencing', 'flipchart', 'sound-system'] as const;

export type ConferenceEnquiry = {
  idempotencyKey: string; organizerName: string; organizerEmail: string; phone: string;
  eventDate: string; startTime: string; endTime: string; attendees: number;
  seatingLayout: typeof seatingLayouts[number]; catering: string[]; equipment: string[];
  overnightRooms: number; notes: string;
};

function cleanString(value: unknown, max: number) {
  return typeof value === 'string' && value.trim().length <= max ? value.trim() : null;
}
function choices(value: unknown, allowed: readonly string[]) {
  return Array.isArray(value) && value.length <= allowed.length && value.every(item => typeof item === 'string' && allowed.includes(item))
    ? [...new Set(value)].sort() : null;
}
export function validateConferenceEnquiry(input: unknown): { value?: ConferenceEnquiry; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const data = input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};
  const idempotencyKey = cleanString(data.idempotencyKey, 80);
  const organizerName = cleanString(data.organizerName, 120);
  const organizerEmail = cleanString(data.organizerEmail, 254);
  const phone = cleanString(data.phone ?? '', 40);
  const eventDate = cleanString(data.eventDate, 10);
  const startTime = cleanString(data.startTime, 5);
  const endTime = cleanString(data.endTime, 5);
  const seatingLayout = cleanString(data.seatingLayout, 20);
  const catering = choices(data.catering, cateringOptions);
  const equipment = choices(data.equipment, equipmentOptions);
  const notes = cleanString(data.notes ?? '', 2000);
  const attendees = data.attendees;
  const overnightRooms = data.overnightRooms;
  if (!idempotencyKey || !/^[a-f0-9-]{36}$/i.test(idempotencyKey)) errors.idempotencyKey = 'Please refresh and try again.';
  if (!organizerName || organizerName.length < 2) errors.organizerName = 'Enter the organizer name.';
  if (!organizerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(organizerEmail)) errors.organizerEmail = 'Enter a valid email address.';
  if (phone === null || (phone && !/^[+\d()\s.-]{6,40}$/.test(phone))) errors.phone = 'Enter a valid phone number or leave it blank.';
  if (!eventDate || !Number.isFinite(dayValue(eventDate)) || eventDate < todayLocal()) errors.eventDate = 'Choose today or a future date.';
  if (!startTime || !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) errors.startTime = 'Choose a start time.';
  if (!endTime || !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) || (startTime && endTime <= startTime)) errors.endTime = 'Choose an end time after the start.';
  if (!Number.isInteger(attendees) || (attendees as number) < 1 || (attendees as number) > 1000) errors.attendees = 'Enter 1–1000 attendees.';
  if (!seatingLayout || !seatingLayouts.includes(seatingLayout as ConferenceEnquiry['seatingLayout'])) errors.seatingLayout = 'Choose a seating layout.';
  if (!catering) errors.catering = 'Choose valid catering needs.';
  if (!equipment) errors.equipment = 'Choose valid equipment needs.';
  if (!Number.isInteger(overnightRooms) || (overnightRooms as number) < 0 || (overnightRooms as number) > 500 || (typeof attendees === 'number' && (overnightRooms as number) > attendees)) errors.overnightRooms = 'Enter a room count no greater than attendees.';
  if (notes === null) errors.notes = 'Keep notes under 2000 characters.';
  if (Object.keys(errors).length) return { errors };
  return { errors, value: { idempotencyKey: idempotencyKey!, organizerName: organizerName!, organizerEmail: organizerEmail!, phone: phone!, eventDate: eventDate!, startTime: startTime!, endTime: endTime!, attendees: attendees as number, seatingLayout: seatingLayout as ConferenceEnquiry['seatingLayout'], catering: catering!, equipment: equipment!, overnightRooms: overnightRooms as number, notes: notes! } };
}

