export const rates={flexible:{name:'Flexible Stay',surcharge:0,detail:'Free demo cancellation up to 24 hours before arrival.'},breakfast:{name:'Bed & Breakfast',surcharge:7500,detail:'Breakfast included for registered guests.'}} as const;
export type Rate=keyof typeof rates;
export function dayValue(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return NaN;const [year,month,day]=value.split('-').map(Number);const date=new Date(Date.UTC(year,month-1,day));return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day?date.getTime():NaN}
export function nightsBetween(a:string,b:string){return Math.round((dayValue(b)-dayValue(a))/86400000)}
export function todayLocal(){const date=new Date();return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`}
// Total party size accepted by the general availability search.
export const availabilitySearchLimit = 8;
export const availabilitySearchCapacity = {
  maxAdults: availabilitySearchLimit,
  maxChildren: availabilitySearchLimit - 1,
  maxGuests: availabilitySearchLimit,
};
export type GuestCapacity = { maxAdults: number; maxChildren: number; maxGuests?: number };

export function guestMaximums(capacity: GuestCapacity, adults: number, children: number) {
  const total = capacity.maxGuests ?? capacity.maxAdults + capacity.maxChildren;
  return { maxAdults: Math.min(capacity.maxAdults, total - children), maxChildren: Math.min(capacity.maxChildren, total - adults) };
}

export function validGuests(adults: number, children: number, capacity: GuestCapacity) {
  const limits = guestMaximums(capacity, adults, children);
  return Number.isInteger(adults) && adults >= 1 && adults <= limits.maxAdults
    && Number.isInteger(children) && children >= 0 && children <= limits.maxChildren;
}

export function validDates(checkin: string, checkout: string, today = todayLocal()) {
  const nights = nightsBetween(checkin, checkout);
  return nights >= 1 && nights <= 30 && checkin >= today;
}

export function validStay(checkin: string, checkout: string, adults: number, children: number, capacity: GuestCapacity) {
  return validDates(checkin, checkout) && validGuests(adults, children, capacity);
}

export function roomCapacityNote(capacity: GuestCapacity) {
  return `This preview room allows up to ${capacity.maxAdults} adults and ${capacity.maxChildren === 1 ? '1 child' : `${capacity.maxChildren} children`}.`;
}

export const bookingCurrency = 'NGN';
const naira = new Intl.NumberFormat('en-NG', { style: 'currency', currency: bookingCurrency, minimumFractionDigits: 0 });
export function money(amount: number) { return `${naira.format(amount)} (demo)`; }
