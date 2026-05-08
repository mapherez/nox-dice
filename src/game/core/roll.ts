import type { DieFace } from './types';
import type { Rng } from './rng';
import { DIE_FACE_COUNT, DICE_PER_TURN } from './constants';

export function rollDice(count: number, rng: Rng): DieFace[] {
  if (!Number.isInteger(count) || count < 1 || count > DICE_PER_TURN) {
    throw new RangeError(`Dice count must be an integer from 1 to ${DICE_PER_TURN}.`);
  }

  return Array.from({ length: count }, () => rollDie(rng));
}

export function rollDie(rng: Rng): DieFace {
  const value = rng();

  if (value < 0 || value >= 1) {
    throw new RangeError('RNG must return a number in [0, 1).');
  }

  return (Math.floor(value * DIE_FACE_COUNT) + 1) as DieFace;
}
