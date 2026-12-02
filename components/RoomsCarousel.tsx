'use client';
import { useRef } from 'react';
import Chevron from './Chevron';
import Link from 'next/link';
import { roomOrder, rooms } from '@/lib/rooms';
import { money } from '@/lib/booking';
import { bookingHandoffHref } from '@/lib/booking-handoff';

export default function RoomsCarousel() {
  const track = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const element = track.current;
    const card = element?.querySelector<HTMLElement>('.home-room-card');
    if (!element || !card) return;
    const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
    const step = card.getBoundingClientRect().width + gap;
    const next = Math.round(element.scrollLeft / step) + direction;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    element.scrollTo({ left: next * step, behavior });
  }

  return <div className="carousel-shell rooms-carousel-shell">
    <div className="room-carousel" ref={track} role="region" aria-roledescription="carousel" aria-label="Gilmaya Hotel and Suites rooms">
      {roomOrder.map(id => {
        const room = rooms[id];
        return <article className="home-room-card" key={id} tabIndex={0}>
          <img src={room.image} alt={`${room.name}`} />
          <div className="room-photo-shade" aria-hidden="true" />
          <div className="room-card-overlay">
            <div className="room-card-summary">
              <h3>{room.name}</h3>
              <p className="room-card-price"><span>From</span><strong>{money(room.baseRate)}</strong><span>per night</span></p>
            </div>
            <div className="room-card-reveal">
              <div className="room-card-meta"><span>Demo occupancy up to {room.maxAdults + room.maxChildren} guests</span></div>
              <div className="room-card-actions">
                <Link className="button button-secondary" href={`/rooms/${id}`}>More Details</Link>
                <Link className="button button-primary" href={bookingHandoffHref({ room: id })}>Book Online</Link>
              </div>
            </div>
          </div>
        </article>;
      })}
    </div>
    <div className="carousel-controls">
      <button type="button" onClick={() => move(-1)} aria-label="Previous rooms" className="icon-control"><Chevron direction="left" /></button>
      <button type="button" onClick={() => move(1)} aria-label="Next rooms" className="icon-control"><Chevron direction="right" /></button>
    </div>
  </div>;
}
