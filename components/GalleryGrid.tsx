'use client';
import { previewImage } from '@/lib/imagery';
import {useState} from 'react';
import { roomOrder, rooms } from '@/lib/rooms';

const photos = [
  [previewImage('hero'), 'Hotel exterior inspiration', 'Hotel'],
  [previewImage('reception'), 'Reception inspiration', 'Hotel'],
  ...roomOrder.map(id => [rooms[id].image, rooms[id].name, 'Rooms']),
  [previewImage('bathroom'), 'Bathroom design inspiration', 'Rooms'],
  [previewImage('lounge'), 'Suite living area inspiration', 'Rooms'],
  [previewImage('restaurant'), 'Restaurant inspiration', 'Restaurant'],
  [previewImage('conference'), 'Theatre-style conference seating', 'Events'],
  [previewImage('banquet'), 'Banquet setup reference', 'Events'],
];
export default function GalleryGrid(){const [filter,setFilter]=useState('All');const [selected,setSelected]=useState<string|null>(null);return <><div className="filter-tabs" role="group" aria-label="Filter gallery">{['All','Hotel','Rooms','Restaurant','Events'].map(label=><button type="button" key={label} className={filter===label?'active':''} onClick={()=>setFilter(label)} aria-pressed={filter===label}>{label}</button>)}</div><div className="gallery-grid">{photos.filter(photo=>filter==='All'||photo[2]===filter).map(([src,alt])=><button className="gallery-tile" type="button" key={src} onClick={()=>setSelected(src)} aria-label={`View ${alt}`}><img src={src} alt={alt}/><span>{alt}</span></button>)}</div>{selected&&<div className="lightbox" role="dialog" aria-modal="true" aria-label="Gallery photo" onClick={()=>setSelected(null)} onKeyDown={event=>{if(event.key==='Escape')setSelected(null)}}><button type="button" onClick={()=>setSelected(null)} autoFocus aria-label="Close photo">×</button><img src={selected} alt={photos.find(photo=>photo[0]===selected)?.[1]||'Gilmaya Hotel and Suites photo'} onClick={event=>event.stopPropagation()}/></div>}</>}
