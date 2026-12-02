'use client';
import {useState} from 'react';
import { roomOrder, rooms } from '@/lib/rooms';

const photos = [
  ['/images/review/hero.webp', 'Hotel exterior inspiration', 'Hotel'],
  ['/images/review/reception.webp', 'Reception inspiration', 'Hotel'],
  ...roomOrder.map(id => [rooms[id].image, rooms[id].name, 'Rooms']),
  ['/images/review/bathroom.webp', 'Bathroom design inspiration', 'Rooms'],
  ['/images/review/lounge.webp', 'Suite living area inspiration', 'Rooms'],
  ['/images/review/restaurant.webp', 'Restaurant inspiration', 'Restaurant'],
  ['/images/review/conference.webp', 'Theatre-style conference seating', 'Events'],
  ['/images/review/banquet.webp', 'Banquet setup reference', 'Events'],
];
export default function GalleryGrid(){const [filter,setFilter]=useState('All');const [selected,setSelected]=useState<string|null>(null);return <><div className="filter-tabs" role="group" aria-label="Filter gallery">{['All','Hotel','Rooms','Restaurant','Events'].map(label=><button type="button" key={label} className={filter===label?'active':''} onClick={()=>setFilter(label)} aria-pressed={filter===label}>{label}</button>)}</div><div className="gallery-grid">{photos.filter(photo=>filter==='All'||photo[2]===filter).map(([src,alt])=><button className="gallery-tile" type="button" key={src} onClick={()=>setSelected(src)} aria-label={`View ${alt}`}><img src={src} alt={alt}/><span>{alt}</span></button>)}</div>{selected&&<div className="lightbox" role="dialog" aria-modal="true" aria-label="Gallery photo" onClick={()=>setSelected(null)} onKeyDown={event=>{if(event.key==='Escape')setSelected(null)}}><button type="button" onClick={()=>setSelected(null)} autoFocus aria-label="Close photo">×</button><img src={selected} alt={photos.find(photo=>photo[0]===selected)?.[1]||'Gilmaya Hotel and Suites photo'} onClick={event=>event.stopPropagation()}/></div>}</>}
