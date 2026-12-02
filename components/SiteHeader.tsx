'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {usePathname} from 'next/navigation';
import { bookingHandoffHref } from '@/lib/booking-handoff';

const links = [['About','/about'],['Rooms','/rooms'],['Offers','/offers'],['Restaurant','/restaurant'],['Conferences','/conferences'],['Events','/banquets-events'],['Gallery','/gallery'],["What’s On",'/whats-on'],['Contact','/contact']];

export default function SiteHeader({ overlay=false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname=usePathname();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 64);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <header className={`site-header ${overlay ? 'over-hero' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
    <div className="topline" aria-hidden="true" />
    <div className="navline">
      <Link className="brand" href="/" aria-label="Gilmaya Hotel and Suites home"><span className="brand-mark">G</span><span>Gilmaya</span></Link>
      <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">{links.map(([label,url]) => <Link key={url} href={url} aria-current={pathname===url?'page':undefined} onClick={() => setOpen(false)}>{label}</Link>)}</nav>
      <Link className="nav-book button button-primary" href={bookingHandoffHref()}>Book Online</Link>
      <button type="button" className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">{open ? 'Close' : 'Menu'} <span>{open ? '×' : '☰'}</span></button>
    </div>
  </header>;
}
