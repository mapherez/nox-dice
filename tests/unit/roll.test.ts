import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../../src/game/core/rng';
import { rollDice } from '../../src/game/core/roll';
import type { Rng } from '../../src/game/core/rng';

describe('rollDice', () => {
  it('maps RNG values to six-sided die faces', () => {
    const rng = rngFrom([0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 0.999999]);

    expect(rollDice(6, rng)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('rejects invalid dice counts', () => {
    const rng = rngFrom([0]);

    expect(() => rollDice(0, rng)).toThrow(RangeError);
    expect(() => rollDice(7, rng)).toThrow(RangeError);
    expect(() => rollDice(1.5, rng)).toThrow(RangeError);
  });

  it('rejects RNG values outside the contract', () => {
    expect(() => rollDice(1, rngFrom([1]))).toThrow(RangeError);
    expect(() => rollDice(1, rngFrom([-0.1]))).toThrow(RangeError);
  });

  it('can create deterministic seeded sequences for tests', () => {
    const first = rollDice(6, createSeededRng(12345));
    const second = rollDice(6, createSeededRng(12345));

    expect(first).toEqual(second);
    expect(first.every((face) => face >= 1 && face <= 6)).toBe(true);
  });
});

function rngFrom(values: number[]): Rng {
  let index = 0;

  return () => values[index++] ?? 0;
}
