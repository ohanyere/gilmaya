'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  availabilitySearchCapacity, availabilitySearchLimit, dayValue, guestMaximums, roomCapacityNote,
  todayLocal, validDates, validGuests, validStay, type Rate,
} from '@/lib/booking';
import { rooms, type RoomId } from '@/lib/rooms';
import GuestPicker from './GuestPicker';
import Chevron from './Chevron';
import { readBookingDraft, saveBookingDraft } from '@/lib/booking-draft';
import { bookingHandoffHref } from '@/lib/booking-handoff';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dateDisplay(value: string) {
  const [year, month, day] = value.split('-');
  return { day: day || '—', monthYear: year && month ? `${months[Number(month) - 1]} ${year.slice(-2)}` : 'Select date' };
}

const emptySelection = { checkin: '', checkout: '', adults: 2, children: 0 };
export default function BookingBar({ compact = false, roomId, initialRate, initialQuery }: {
  compact?: boolean;
  roomId?: RoomId;
  initialRate?: Rate;
  initialQuery?: string;
}) {
  const router = useRouter();
  const [todayISO, setTodayISO] = useState('');
  const [selection, setSelection] = useState(emptySelection);
  const [error, setError] = useState('');
  const capacity = roomId ? rooms[roomId] : availabilitySearchCapacity;
  const { checkin, checkout, adults, children } = selection;
  const limits = guestMaximums(capacity, adults, children);
  const limitNote = roomId ? roomCapacityNote(capacity) : `Search for up to ${availabilitySearchLimit} guests total.`;

  useEffect(() => {
    const today = todayLocal();
    const roomDraft = readBookingDraft(roomId);
    const generalDraft = roomId ? readBookingDraft() : roomDraft;
    const url = new URLSearchParams(initialQuery);
    function value(field: string) {
      return url.get(field) ?? roomDraft.get(field) ?? generalDraft.get(field);
    }
    const savedCheckin = value('checkin') ?? '';
    const checkin = dayValue(savedCheckin) >= dayValue(today) ? savedCheckin : today;
    const savedCheckout = value('checkout') ?? '';
    const checkout = validDates(checkin, savedCheckout, today)
      ? savedCheckout : new Date(dayValue(checkin) + 86_400_000).toISOString().slice(0, 10);
    const requestedAdults = Number(value('adults') ?? 2);
    const requestedChildren = Number(value('children') ?? 0);
    const adults = validGuests(requestedAdults, 0, capacity) ? requestedAdults : Math.min(2, capacity.maxAdults);
    const children = validGuests(adults, requestedChildren, capacity) ? requestedChildren : 0;
    setTodayISO(today);
    setSelection({ checkin, checkout, adults, children });
  }, [capacity, initialQuery, roomId]);

  function updateSelection(update: Partial<typeof emptySelection>) {
    const next = { ...selection, ...update };
    setSelection(next);
    if (!validStay(next.checkin, next.checkout, next.adults, next.children, capacity)) return;
    saveBookingDraft(next, roomId);
  }

  const arrival = dateDisplay(checkin);
  const departure = dateDisplay(checkout);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!validStay(checkin, checkout, adults, children, capacity)) {
      setError(`Choose a valid 1–30 night stay. ${limitNote}`);
      return;
    }
    setError('');
    updateSelection({});
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const changingRoom = submitter?.getAttribute('value') === 'change-room';
    router.push(bookingHandoffHref({ room: changingRoom ? undefined : roomId, checkin, checkout, adults, children, rate: initialRate }));
  }

  const submitButton = <button className="button button-primary" type="submit">{compact ? 'Check availability' : roomId ? 'Book Online' : 'Search Availability'}</button>;

  return <form className={`booking-bar ${compact ? 'compact' : ''}`} onSubmit={submit}>
    <div className="booking-fields">
      <label className="booking-field">
        <span className="booking-field-caption">CHECK-IN</span>
        <span className="booking-field-value" aria-hidden="true"><span className="booking-field-number">{arrival.day}</span><span className="booking-field-detail">{arrival.monthYear}</span></span>
        <span className="booking-field-chevron" aria-hidden="true"><Chevron direction="down" /></span>
        <input aria-label="Check-in" type="date" onClick={event => event.currentTarget.showPicker?.()} min={todayISO} value={checkin} onChange={event => updateSelection({ checkin: event.target.value })} required />
      </label>
      <label className="booking-field">
        <span className="booking-field-caption">CHECK-OUT</span>
        <span className="booking-field-value" aria-hidden="true"><span className="booking-field-number">{departure.day}</span><span className="booking-field-detail">{departure.monthYear}</span></span>
        <span className="booking-field-chevron" aria-hidden="true"><Chevron direction="down" /></span>
        <input aria-label="Check-out" type="date" onClick={event => event.currentTarget.showPicker?.()} min={checkin || todayISO} value={checkout} onChange={event => updateSelection({ checkout: event.target.value })} required />
      </label>
      <GuestPicker adults={adults} children={children} maxAdults={limits.maxAdults}
        maxChildren={limits.maxChildren} limitNote={limitNote}
        setAdults={adults => updateSelection({ adults })} setChildren={children => updateSelection({ children })} />
    </div>
    {compact ? <div className="booking-date-actions">
      {submitButton}
      {roomId && <button className="button button-secondary" type="submit" value="change-room">Choose another room</button>}
    </div> : submitButton}
    {error && <p className="booking-error" role="alert">{error}</p>}
  </form>;
}
