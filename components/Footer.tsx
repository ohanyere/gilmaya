'use client';
import Link from 'next/link';
import { bookingHandoffHref } from '@/lib/booking-handoff';

const groups = [
  { heading: 'Explore', links: [['Rooms', '/rooms'], ['Restaurant', '/restaurant'], ['Conferences', '/conferences'], ['Banquets & Events', '/banquets-events']] },
  { heading: 'Hotel', links: [['About Gilmaya Hotel and Suites', '/about'], ['Offers', '/offers'], ['Gallery', '/gallery'], ["What’s On", '/whats-on']] },
  { heading: 'Guest Information', links: [['Contact', '/contact'], ['Room previews', '/rooms']] },
] as const;

export default function Footer() {
  return <footer className="footer">
    <div className="footer-main">
      {groups.map(group => <div className="footer-column" key={group.heading}>
        <h2>{group.heading}</h2>
        <nav aria-label={`${group.heading} footer links`}>{group.links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
      </div>)}
      <div className="footer-column footer-plan">
        <h2>Plan Your Stay</h2>
        <p>Find your space at Gilmaya Hotel and Suites and explore a sample stay.</p>
        <Link className="footer-book button button-primary" href={bookingHandoffHref()}>Book Online</Link>
      </div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Gilmaya Hotel and Suites</span><span>Private concept demo · No live bookings</span><button type="button" onClick={() => window.dispatchEvent(new Event('gilmaya-cookie-settings'))}>Cookie settings</button></div>
  </footer>;
}
