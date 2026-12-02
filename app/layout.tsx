import type { Metadata } from 'next';
import './globals.css';
import './fonts.css';
import CookieConsent from '@/components/CookieConsent';
export const metadata: Metadata = { title: 'Gilmaya Hotel and Suites | Aguleri', description: 'Discover Gilmaya Hotel and Suites in Aguleri: rooms, dining, meetings, and a sample booking experience.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<CookieConsent/></body></html>;
}
