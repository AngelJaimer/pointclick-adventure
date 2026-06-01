import type { Room } from '../engine/types';
import { PLAZA } from './plaza';
import { POSADA } from './posada';

// Register every room here, keyed by its id. Exits reference these ids.
export const ROOMS: Record<string, Room> = {
  plaza: PLAZA,
  posada: POSADA,
};

// The room the game opens in.
export const START_ROOM = 'plaza';
