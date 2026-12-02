import { previewImage } from '@/lib/imagery';
import { roomRate } from './rooms';

export const offers = {
  'flexible-stay': {slug:'flexible-stay',name:'Flexible Stay',category:'Stays',image:previewImage('room-03'),price:roomRate('preview-03','flexible'),summary:'A comfortable room and flexibility for plans that may change.',detail:'Choose your room and dates in the demo booking flow. The flexible sample rate allows demo cancellation up to 24 hours before arrival.',rate:'flexible'},
  'bed-and-breakfast': {slug:'bed-and-breakfast',name:'Bed & Breakfast',category:'Dining',image:previewImage('restaurant'),price:roomRate('preview-03','breakfast'),summary:'Start the day slowly with a restful room and breakfast.',detail:'Breakfast is included for registered guests in this sample rate. Choose your room and dates to see the full demo total.',rate:'breakfast'}
} as const;
export type OfferId = keyof typeof offers;
export const offerOrder: OfferId[] = ['flexible-stay','bed-and-breakfast'];
export function isOfferId(value:string):value is OfferId{return Object.hasOwn(offers,value)}
