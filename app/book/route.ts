import { NextRequest, NextResponse } from 'next/server';
import { availabilitySearchCapacity, validStay, rates } from '@/lib/booking';
import { resolveRoomId, rooms } from '@/lib/rooms';

export const dynamic = 'force-dynamic';

// Local demo handoff. Carry the search forward without assigning a room.
export function GET(request: NextRequest) {
  const input = request.nextUrl.searchParams;
  const requestedRoom = input.get('room');
  const room = resolveRoomId(requestedRoom);
  const rate = input.get('rate');
  const checkin = input.get('checkin') ?? '';
  const checkout = input.get('checkout') ?? '';
  const adults = Number(input.get('adults') ?? 2);
  const children = Number(input.get('children') ?? 0);
  const capacity = room ? rooms[room] : availabilitySearchCapacity;
  const target = new URL('/booking', request.url);

  if (room) target.searchParams.set('room', room);
  if (rate && Object.hasOwn(rates, rate)) target.searchParams.set('rate', rate);
  for (const field of ['checkin', 'checkout', 'adults', 'children']) {
    const value = input.get(field);
    if (value !== null) target.searchParams.set(field, value);
  }

  if (requestedRoom !== null && !room) {
    target.searchParams.set('invalid', 'room');
  } else if (validStay(checkin, checkout, adults, children, capacity)) {
    target.pathname = '/booking/rooms';
    target.searchParams.set('adults', String(adults));
    target.searchParams.set('children', String(children));
  } else if (['checkin', 'checkout', 'adults', 'children'].some(field => input.has(field))) {
    target.searchParams.set('invalid', 'selection');
  }

  return new NextResponse(null, { status: 303, headers: { Location: target.pathname + target.search } });
}
