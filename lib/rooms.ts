import { previewImage } from '@/lib/imagery';
import { rates, type Rate } from './booking';

export const roomOrder = ['preview-01', 'preview-02', 'preview-03', 'preview-04', 'preview-05', 'preview-06'] as const;
export type RoomId = typeof roomOrder[number];
export const defaultRoomId = 'preview-03';

const sampleRates = [45000, 50000, 55000, 50000, 55000, 60000];

const previews = roomOrder.map((id, index) => {
  const number = id.slice(-2);
  return [id, {
    id,
    name: `Room Preview ${number}`,
    image: previewImage(`room-${number}`),
    maxAdults: 2,
    maxChildren: id === defaultRoomId ? 1 : 0,
    baseRate: sampleRates[index],
  }] as const;
});
export const rooms = Object.fromEntries(previews) as Record<RoomId, typeof previews[number][1]>;

const legacyRooms = { twin: 'preview-01', queen: 'preview-02', king: 'preview-03' } as const;

export function resolveRoomId(value: string | null): RoomId | undefined {
  if (value && Object.hasOwn(rooms, value)) return value as RoomId;
  if (value && Object.hasOwn(legacyRooms, value)) return legacyRooms[value as keyof typeof legacyRooms];
}

export function roomRate(roomId: RoomId, rate: Rate) {
  return rooms[roomId].baseRate + rates[rate].surcharge;
}
