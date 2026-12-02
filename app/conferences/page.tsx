import { previewImage, previewImageLabel } from '@/lib/imagery';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Footer from '@/components/Footer';
import ConferenceQuoteForm from '@/components/ConferenceQuoteForm';

export default function Conferences() {
  return <><PageHero title="Conferences" subtitle="Space for ideas and conversation" image={previewImage('conference')} position="50% 48%" mobilePosition="55% center" /><main>
    <section className="reference-intro"><h2>Meet with purpose</h2><p className="section-subtitle">A calm setting for productive gatherings</p><p>Bring people together for planning, presentations and conversation at Gilmaya Hotel and Suites in Aguleri. Share your event needs and our team will confirm a suitable space, availability and a tailored quote.</p><a className="button button-secondary" href="#conference-quote">Request a Conference Quote</a></section>
    <section className="editorial-photo-section pale"><img src={previewImage('conference')} alt={previewImageLabel('Theatre-style rows facing the presentation area', 'Conference space')} /><div><h2>Meeting spaces</h2><p>Plan a team session or a larger gathering. Tell us your attendee count and preferred seating layout so our team can recommend a venue and confirm its capacity.</p></div></section>
    <section className="conference-planning"><h2>Plan the right setup</h2><p>Venue capacity and arrangements are confirmed with your quote.</p><div className="conference-planning-grid"><article><h3>Seating & capacity</h3><p>Request theatre, classroom, boardroom, U-shape, banquet or cabaret seating. Include your guest count so we can check the best fit.</p></article><article><h3>Facilities</h3><p>Tell us if you need a projector, microphone, video conferencing, flipchart or sound system. Add catering preferences to your request.</p></article><article><h3>Overnight stays</h3><p>Need rooms for delegates? Include the number of overnight rooms and we will factor accommodation into the quote.</p><Link href="/rooms">Explore rooms →</Link></article></div></section>
    <section className="inquiry-layout conference-inquiry" id="conference-quote"><div className="inquiry-image"><img src={previewImage('conference')} alt={previewImageLabel('Theatre-style conference seating reference', 'Conference space')} /></div><div><h2>Request a conference quote</h2><p>Share your event details. Our team will confirm availability and follow up with a quote.</p><ConferenceQuoteForm /></div></section>
  </main><Footer /></>;
}
