'use client';

import { useEffect, useId, useRef } from 'react';
import Chevron from './Chevron';

type GuestPickerProps = {
  adults: number;
  children: number;
  maxAdults: number;
  maxChildren: number;
  limitNote: string;
  setAdults: (value: number) => void;
  setChildren: (value: number) => void;
};

export default function GuestPicker({ adults, children, maxAdults, maxChildren, limitNote, setAdults, setChildren }: GuestPickerProps) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;

    function position() {
      const field = trigger.current;
      if (!field || !element) return;
      const rect = field.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const roomAbove = rect.top - 20;
      const roomBelow = height - rect.bottom - 20;
      const above = roomAbove >= 280 || roomAbove > roomBelow;
      const offset = above ? height - rect.top + 8 : rect.bottom + 8;
      element.style.setProperty('--guest-left', `${Math.max(12, Math.min(rect.left, width - 312))}px`);
      element.style.setProperty('--guest-top', above ? 'auto' : `${offset}px`);
      element.style.setProperty('--guest-bottom', above ? `${offset}px` : 'auto');
      element.style.setProperty('--guest-height', `${Math.max(0, above ? roomAbove : roomBelow)}px`);
    }

    function updatePosition() {
      if (element?.matches(':popover-open')) position();
    }

    function focusGuestControls() {
      if (!element?.matches(':popover-open')) return;
      const label = trigger.current?.querySelector('.booking-field-caption')?.textContent;
      const row = Array.from(element.querySelectorAll('.guest-row')).find(row => row.getAttribute('aria-label') === label);
      const firstAction = row?.querySelector<HTMLButtonElement>('button:not(:disabled)');
      (firstAction ?? element.querySelector<HTMLButtonElement>('.guest-done'))?.focus({ preventScroll: true });
    }

    element.addEventListener('beforetoggle', position);
    element.addEventListener('toggle', focusGuestControls);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      element.removeEventListener('beforetoggle', position);
      element.removeEventListener('toggle', focusGuestControls);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, []);

  function closePicker() {
    panel.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }

  function adjustCount(value: number, limit: number, set: (value: number) => void) {
    // Keep focus inside the picker when the activated control becomes disabled.
    if (value === limit) panel.current?.querySelector<HTMLButtonElement>('.guest-done')?.focus({ preventScroll: true });
    set(value);
  }

  const groups = [
    { label: 'Adults', count: adults, min: 1, max: maxAdults, set: setAdults },
    { label: 'Children', count: children, min: 0, max: maxChildren, set: setChildren },
  ];

  return <>
    {groups.map(({ label, count }) => (
      <button key={label} type="button" className="booking-field guest-trigger" popoverTarget={id}
        aria-haspopup="dialog" aria-label={`${label}: ${count}`}
        onClick={event => { trigger.current = event.currentTarget; }}>
        <span className="booking-field-caption">{label}</span>
        <span className="booking-field-value" aria-hidden="true"><span className="booking-field-number">{count}</span></span>
        <span className="booking-field-chevron" aria-hidden="true"><Chevron direction="down" /></span>
      </button>
    ))}
    <div id={id} ref={panel} className="guest-popover" popover="auto" role="dialog" aria-labelledby={`${id}-heading`} aria-describedby={`${id}-limit`}
      onKeyDown={event => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        closePicker();
      }}>
      <h2 id={`${id}-heading`}>Guests</h2>
      <p className="guest-limit-note" id={`${id}-limit`}>{limitNote}</p>
      {groups.map(({ label, count, min, max, set }) => (
        <div className="guest-row" role="group" aria-label={label} key={label}>
          <span>{label}</span>
          <div className="guest-stepper">
            <button type="button" className="icon-control" aria-label={`Remove one ${label === 'Adults' ? 'adult' : 'child'}`}
              disabled={count <= min} onClick={() => adjustCount(count - 1, min, set)}>−</button>
            <output aria-live="polite" aria-label={label}>{count}</output>
            <button type="button" className="icon-control" aria-label={`Add one ${label === 'Adults' ? 'adult' : 'child'}`}
              disabled={count >= max} onClick={() => adjustCount(count + 1, max, set)}>+</button>
          </div>
        </div>
      ))}
      <button type="button" className="button button-primary guest-done" onClick={closePicker}>Done</button>
    </div>
  </>;
}
