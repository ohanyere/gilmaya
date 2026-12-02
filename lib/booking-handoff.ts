import type { Rate } from './booking';
import type { RoomId } from './rooms';

export function bookingHandoffHref(selection: { room?: RoomId; rate?: Rate; checkin?: string; checkout?: string; adults?: number; children?: number } = {}) {
  const query = new URLSearchParams();
  if (selection.room) query.set('room', selection.room);
  if (selection.rate) query.set('rate', selection.rate);
  if (selection.checkin) query.set('checkin', selection.checkin);
  if (selection.checkout) query.set('checkout', selection.checkout);
  if (selection.adults !== undefined) query.set('adults', String(selection.adults));
  if (selection.children !== undefined) query.set('children', String(selection.children));
  return `/book${query.size ? `?${query}` : ''}`;
}
