import type { RoomId } from './rooms';

function draftKey(room?: RoomId) {
  return room ? `gilmaya-booking-draft-${room}` : 'gilmaya-booking-draft';
}

export function readBookingDraft(room?: RoomId) {
  try {
    return new URLSearchParams(sessionStorage.getItem(draftKey(room)) ?? '');
  } catch {
    return new URLSearchParams();
  }
}

export function saveBookingDraft(selection: { checkin: string; checkout: string; adults: number; children: number }, room?: RoomId) {
  const { checkin, checkout, adults, children } = selection;
  try {
    sessionStorage.setItem(draftKey(room), new URLSearchParams({
      checkin, checkout, adults: String(adults), children: String(children),
    }).toString());
  } catch {
    // The URL still carries the selection when session storage is unavailable.
  }
}
