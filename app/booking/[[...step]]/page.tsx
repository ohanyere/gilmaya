import { Suspense } from 'react';import BookingFlow from '@/components/BookingFlow';
export default function BookingPage(){return <Suspense fallback={<main className="section-pad">Loading booking…</main>}><BookingFlow/></Suspense>}
