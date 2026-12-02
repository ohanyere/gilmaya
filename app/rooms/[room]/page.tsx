import { previewImage, previewImageLabel, localPhotoReview } from '@/lib/imagery';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import Footer from '@/components/Footer';
import { roomOrder, rooms, resolveRoomId } from '@/lib/rooms';
import { money } from '@/lib/booking';
import { bookingHandoffHref } from '@/lib/booking-handoff';

export function generateStaticParams() {
  return roomOrder.map(room => ({ room }));
}

export default async function RoomDetail({ params }: { params: Promise<{ room: string }> }) {
  const { room: slug } = await params;
  const id = resolveRoomId(slug);
  if (!id) notFound();
  if (id !== slug) redirect(`/rooms/${id}`);

  const room = rooms[id];
  const inspiration = roomOrder.indexOf(id) % 2 === 0
    ? { image: 'bathroom', label: 'Bathroom design inspiration' }
    : { image: 'lounge', label: 'Suite living area inspiration' };

  const inspirationLabel = previewImageLabel(inspiration.label, inspiration.image === 'bathroom' ? 'Bathroom' : 'Suite living area');

  return <>
    <SiteHeader />
    <main className="detail-page">
      <div className="detail-top">
        <div className="detail-cover">
          <img src={room.image} alt={room.name} />
          <h1>{room.name}</h1>
        </div>
        <aside className="detail-book-panel">
          <h2>Book online</h2>
          <p>From <strong>{money(room.baseRate)}</strong> per night</p>
          <Link className="button button-primary" href={bookingHandoffHref({ room: id })}>Book Online</Link>
          <ul>
            <li>Demo occupancy up to {room.maxAdults + room.maxChildren} guests</li>
            <li>Sample rates and confirmation</li>
          </ul>
        </aside>
      </div>
      <div className="detail-body">
        <p>{localPhotoReview ? 'This candidate photograph is for local design review.' : 'Illustrations are provided for this preview.'} The actual room category and specifications are pending verification.</p>
        <figure className="room-inspiration">
          <img src={previewImage(inspiration.image)} alt={inspirationLabel} loading="lazy" />
          <figcaption>{inspirationLabel} · General reference</figcaption>
        </figure>
        <h2>Amenities</h2>
        <p>Room-specific amenities, dimensions and occupancy are pending verification.</p>
        <h2>Important information</h2>
        <p>All rates and occupancy limits shown in the booking flow are fictional for this demo.</p>
      </div>
      <section className="other-rooms">
        <h2>Other rooms</h2>
        <div>{roomOrder.filter(other => other !== id).map(other => (
          <Link key={other} href={`/rooms/${other}`}>
            <img src={rooms[other].image} alt="" loading="lazy" />
            <span>{rooms[other].name}</span>
          </Link>
        ))}</div>
        <Link className="button button-secondary" href="/rooms">See All Rooms</Link>
      </section>
    </main>
    <Footer />
  </>;
}
