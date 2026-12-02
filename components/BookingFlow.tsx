'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from './SiteHeader';
import Footer from './Footer';
import BookingBar from './BookingBar';
import { saveBookingDraft } from '@/lib/booking-draft';
import {
  availabilitySearchCapacity, availabilitySearchLimit, bookingCurrency, rates, nightsBetween,
  validGuests, validStay, roomCapacityNote, money, type Rate,
} from '@/lib/booking';
import { rooms, resolveRoomId, roomOrder, roomRate, type RoomId } from '@/lib/rooms';

type Selection = { checkin: string; checkout: string; adults: number; children: number };
type PreviewRoom = typeof rooms[RoomId];

function guestSummary(adults: number, children: number) {
  return `${adults} ${adults === 1 ? 'adult' : 'adults'}, ${children} ${children === 1 ? 'child' : 'children'}`;
}

const steps = [
  ['dates', 'Dates & guests'], ['rooms', 'Room & rate'], ['checkout', 'Checkout'], ['confirmation', 'Demo result'],
] as const;

function bookingHref(step: string, search: URLSearchParams, room?: RoomId, rate?: Rate) {
  const params = new URLSearchParams(search);
  if (room) params.set('room', room);
  if (rate) params.set('rate', rate);
  return `/booking${step ? `/${step}` : ''}${params.size ? `?${params}` : ''}`;
}

export default function BookingFlow() {
  const path = usePathname();
  const router = useRouter();
  const qs = useSearchParams();
  const step = path.split('/')[2] || 'dates';
  const requestedRoom = qs.get('room');
  const roomId = resolveRoomId(requestedRoom);
  const room = roomId ? rooms[roomId] : undefined;
  const checkin = qs.get('checkin') ?? '';
  const checkout = qs.get('checkout') ?? '';
  const adults = Number(qs.get('adults') ?? 2);
  const children = Number(qs.get('children') ?? 0);
  const rateId = qs.get('rate');
  const rate = rateId === 'flexible' || rateId === 'breakfast' ? rateId : undefined;
  const nights = nightsBetween(checkin, checkout);
  const valid = (!requestedRoom || !!room) && validStay(checkin, checkout, adults, children, room ?? availabilitySearchCapacity);
  const search = new URLSearchParams();
  for (const field of ['checkin', 'checkout', 'adults', 'children']) {
    const value = qs.get(field);
    if (value !== null) search.set(field, value);
  }
  const editHref = bookingHref('', search, roomId, rate);
  const resultsHref = bookingHref('rooms', search, roomId, rate);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [sessionCheck, setSessionCheck] = useState<{ requested: string; stored: string | null } | null>(null);
  const [confirmError, setConfirmError] = useState(false);
  const marker = `${bookingCurrency}|${roomId}|${checkin}|${checkout}|${adults}|${children}|${rate}`;

  useEffect(() => {
    if (step !== 'confirmation') {
      setSessionCheck(null);
      return;
    }
    let stored = null;
    try { stored = sessionStorage.getItem('gilmaya-demo-confirmation'); } catch {}
    setSessionCheck({ requested: marker, stored });
  }, [step, marker]);

  const resultChecked = sessionCheck?.requested === marker;
  const demoComplete = step === 'confirmation' && valid && !!room && !!rate && resultChecked && sessionCheck.stored === marker;
  const title = step === 'dates' ? (room ? 'Book your stay' : 'Search availability')
    : step === 'rooms' ? (room ? 'Choose your rate' : 'Availability results')
    : step === 'checkout' ? 'Review your stay'
    : demoComplete ? 'Thank you for trying our demo' : 'Your demo result';

  useEffect(() => {
    if (step !== 'dates' && valid) saveBookingDraft({ checkin, checkout, adults, children }, roomId);
  }, [step, valid, checkin, checkout, adults, children, roomId]);

  function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (!roomId || !valid || !rate) return;
    try {
      sessionStorage.setItem('gilmaya-demo-confirmation', marker);
    } catch {
      setConfirmError(true);
      return;
    }
    router.push(bookingHref('confirmation', search, roomId, rate));
  }

  return <>
    <SiteHeader />
    <main className="booking-page">
      <header className="booking-title">
        <span className="eyebrow">GILMAYA HOTEL AND SUITES · PRIVATE DEMO</span>
        <h1>{demoComplete && <span className="booking-complete-mark" aria-hidden="true">✓</span>}{title}</h1>
        {step === 'confirmation' && demoComplete && <p className="booking-complete-status">Demo complete — no reservation or payment was made.</p>}
      </header>
      <nav className="booking-progress" aria-label="Booking progress">
        <ol className="steps">{steps.map(([id, label], index) => (
          <li key={id} className={step === id ? 'active' : undefined} aria-current={step === id ? 'step' : undefined}>
            <span className="booking-step-number">{index + 1}</span><span>{label}</span>
          </li>
        ))}</ol>
      </nav>

      {step === 'dates' && <div className={`booking-start${room ? ' booking-entry-layout' : ' booking-entry-general'}`}>
        {room && <article className="booking-room-card">
          <img className="booking-room-photo" src={room.image} alt={room.name} />
          <div className="booking-room-copy">
            <h2>{room.name}</h2>
            <p>A sample room for exploring a stay at Gilmaya.</p>
            <p>{roomCapacityNote(room)}</p>
          </div>
        </article>}
        <section className="booking-date-panel" aria-labelledby="booking-dates-heading">
          <h2 id="booking-dates-heading">Dates and guests</h2>
          {qs.has('invalid') && <p role="alert">{qs.get('invalid') === 'room' ? 'That room could not be found. Search the preview catalogue below.' : 'The submitted dates or guest counts were outside the allowed limits. Review the fields below.'}</p>}
          <BookingBar compact roomId={roomId} initialRate={rate} initialQuery={search.toString()} />
          {!room && <p className="small-note">Search for up to {availabilitySearchLimit} guests total. Results are checked against each preview room’s capacity.</p>}
        </section>
      </div>}

      {step !== 'dates' && !valid && <div className="invalid-panel">
        <h2>Choose valid dates and guests</h2>
        <p>Stay for 1–30 nights from today. {room ? roomCapacityNote(room) : `Search for up to ${availabilitySearchLimit} guests total.`}</p>
        <Link className="button button-primary" href={editHref}>Edit Search</Link>
      </div>}

      {step === 'rooms' && valid && !room && <AvailabilityResults search={search} adults={adults} children={children} rate={rate} editHref={editHref} />}

      {step === 'rooms' && valid && roomId && room && <div className="result-layout booking-journey-grid">
        <StayAside room={room} checkin={checkin} checkout={checkout} adults={adults} children={children} nights={nights} editHref={editHref} />
        <section className="rates" aria-label="Available rates">
          {(Object.keys(rates) as Rate[]).map(id => (
            <div className={`rate-row ${rate === id ? 'requested-rate' : ''}`} key={id}>
              <div><strong>{rates[id].name}</strong><p>{rates[id].detail}</p></div>
              <div className="rate-action"><span>{money(roomRate(roomId, id))} <small>/ night</small></span><Link className="button button-primary" href={bookingHref('checkout', search, roomId, id)}>Select Rate</Link></div>
            </div>
          ))}
        </section>
      </div>}

      {(step === 'checkout' || step === 'confirmation') && valid && !room && <div className="invalid-panel">
        <h2>Choose a preview room</h2><p>Select a room that fits your party before continuing.</p>
        <Link className="button button-primary" href={resultsHref}>View Availability</Link>
      </div>}

      {step === 'checkout' && valid && roomId && room && rate && <div className="result-layout booking-journey-grid">
        <StayAside room={room} checkin={checkin} checkout={checkout} adults={adults} children={children} nights={nights} editHref={editHref} rate={rate} />
        <form className="checkout-form" onSubmit={confirm}>
          <div className="demo-notice"><strong>Demo checkout</strong><p>This is a private sample flow. No payment is collected, no inventory is held, and no email or guest notification is sent.</p></div>
          <h2>Guest details</h2><p>These details stay in this browser session for the demo.</p>
          <div className="form-grid">
            <label>FULL NAME<input required autoComplete="name" value={guestName} onChange={event => setGuestName(event.target.value)} placeholder="Your name" minLength={2} /></label>
            <label>EMAIL ADDRESS<input type="email" required autoComplete="email" value={guestEmail} onChange={event => setGuestEmail(event.target.value)} placeholder="you@example.com" /></label>
          </div>
          <label className="checkbox-line"><input type="checkbox" required /> I understand this is a demo confirmation only.</label>
          <div className="booking-actions">
            <button className="button button-primary" type="submit">Complete demo</button>
            <Link className="button button-secondary" href={resultsHref}>Back to rates</Link>
          </div>
          {confirmError && <p role="alert">This browser could not save the demo result in your session.</p>}
        </form>
      </div>}

      {step === 'checkout' && valid && room && !rate && <div className="invalid-panel"><h2>Select a rate</h2><Link className="button button-primary" href={resultsHref}>View Rates</Link></div>}

      {step === 'confirmation' && valid && room && rate && demoComplete && <>
        <section className="booking-completed-stay" aria-label="Demo stay details">
          <img className="booking-room-photo" src={room.image} alt={room.name} />
          <div className="booking-room-copy">
            <h2>{room.name}</h2>
            <StayDetails checkin={checkin} checkout={checkout} adults={adults} children={children} nights={nights} rate={rate} />
            <StayPrice room={room} rate={rate} nights={nights} />
          </div>
        </section>
        <div className="booking-actions booking-completed-actions">
          <Link className="button button-primary" href="/">Return to homepage</Link>
          <Link className="button button-secondary" href="/booking">Start another demo booking</Link>
        </div>
      </>}

      {step === 'confirmation' && valid && room && (!rate || (resultChecked && !demoComplete)) && <div className="invalid-panel">
        <h2>No demo result found</h2><p>Complete demo checkout in this browser session to view your result.</p><Link className="button button-primary" href={resultsHref}>View Rates</Link>
      </div>}
    </main>
    <Footer />
  </>;
}

function AvailabilityResults({ search, adults, children, rate, editHref }: { search: URLSearchParams; adults: number; children: number; rate?: Rate; editHref: string }) {
  const matches = roomOrder.filter(id => validGuests(adults, children, rooms[id]));
  if (!matches.length) return <div className="invalid-panel">
    <h2>No single preview room fits this party</h2>
    <p>{guestSummary(adults, children)} · {search.get('checkin')} to {search.get('checkout')}</p>
    <p>The demo checks one room at a time. Edit your search to see which preview rooms fit.</p>
    <Link className="button button-primary" href={editHref}>Edit Search</Link>
  </div>;

  return <section className="availability-results result-layout">
    <div className="result-main">{matches.map(id => {
      const room = rooms[id];
      return <article className="result-card" key={id}>
        <img src={room.image} alt={room.name} />
        <div className="result-copy">
          <span className="eyebrow">SAMPLE INVENTORY</span><h2>{room.name}</h2><p>{roomCapacityNote(room)}</p>
          <Link className="button button-primary" href={bookingHref('rooms', search, id, rate)}>Choose {room.name}</Link>
        </div>
      </article>;
    })}</div>
    <aside className="booking-search-card">
      <h3>Your search</h3>
      <p>{guestSummary(adults, children)}<br />{search.get('checkin')} to {search.get('checkout')}</p>
      <Link className="button button-secondary" href={editHref}>Edit dates and guests</Link>
    </aside>
  </section>;
}

function StayDetails({ checkin, checkout, adults, children, nights, rate }: Selection & { nights: number; rate?: Rate }) {
  const details = [
    ...(rate ? [['Rate', rates[rate].name]] : []),
    ['Check-in', checkin], ['Check-out', checkout], ['Nights', nights],
    ['Adults', adults], ['Children', children],
  ];
  return <dl className="booking-stay-details">{details.map(([label, value]) => (
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
  ))}</dl>;
}

function StayPrice({ room, rate, nights }: { room: PreviewRoom; rate: Rate; nights: number }) {
  const surcharge = rates[rate].surcharge;
  const nightLabel = nights === 1 ? 'night' : 'nights';
  return <dl className="booking-price-details">
    <div><dt>Room × {nights} {nightLabel}</dt><dd>{money(room.baseRate * nights)}</dd></div>
    {surcharge > 0 && <div><dt>Breakfast rate supplement × {nights} {nightLabel}</dt><dd>{money(surcharge * nights)}</dd></div>}
    <div className="booking-price-total"><dt>Demo total (NGN)</dt><dd>{money(roomRate(room.id, rate) * nights)}</dd></div>
  </dl>;
}

function StayAside({ room, editHref, rate, ...stay }: Selection & {
  room: PreviewRoom; nights: number; editHref: string; rate?: Rate;
}) {
  return <aside className="booking-stay-card">
    <img className="booking-room-photo" src={room.image} alt={room.name} />
    <div className="booking-room-copy">
      <span className="eyebrow">YOUR STAY</span>
      <h3>{room.name}</h3>
      <StayDetails {...stay} rate={rate} />
      {rate && <StayPrice room={room} rate={rate} nights={stay.nights} />}
      <Link className="button button-secondary" href={editHref}>Edit dates and guests</Link>
    </div>
  </aside>;
}
