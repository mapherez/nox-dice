import { describe, expect, it } from 'vitest';
import {
  getPotentialScoringDieIds,
  getValidScoringSelections,
  hasScoringMove,
  isBust,
  scoreGroup,
  scoreSelectedDice,
  validateSelectedFacesAgainstRoll,
} from '../../src/game/core/scoring';
import { createDiceFromFaces } from '../../src/game/core/turnMachine';
import type { DieFace } from '../../src/game/core/types';

describe('scoreGroup', () => {
  it('scores singles', () => {
    expect(scoreGroup(1, 1)).toBe(100);
    expect(scoreGroup(1, 2)).toBe(200);
    expect(scoreGroup(5, 1)).toBe(50);
    expect(scoreGroup(5, 2)).toBe(100);
  });

  it('scores three of a kind', () => {
    expect(scoreGroup(1, 3)).toBe(1000);
    expect(scoreGroup(2, 3)).toBe(200);
    expect(scoreGroup(3, 3)).toBe(300);
    expect(scoreGroup(4, 3)).toBe(400);
    expect(scoreGroup(5, 3)).toBe(500);
    expect(scoreGroup(6, 3)).toBe(600);
  });

  it('doubles each extra die for four or more of a kind', () => {
    expect(scoreGroup(1, 4)).toBe(2000);
    expect(scoreGroup(1, 5)).toBe(4000);
    expect(scoreGroup(1, 6)).toBe(8000);
    expect(scoreGroup(4, 4)).toBe(800);
    expect(scoreGroup(4, 5)).toBe(1600);
    expect(scoreGroup(4, 6)).toBe(3200);
    expect(scoreGroup(5, 4)).toBe(1000);
    expect(scoreGroup(5, 5)).toBe(2000);
    expect(scoreGroup(5, 6)).toBe(4000);
  });
});

describe('scoreSelectedDice', () => {
  it.each<[DieFace[], number]>([
    [[1], 100],
    [[1, 1], 200],
    [[5], 50],
    [[5, 5], 100],
    [[1, 1, 1], 1000],
    [[2, 2, 2], 200],
    [[2, 2, 2, 2], 400],
    [[3, 3, 3], 300],
    [[4, 4, 4], 400],
    [[5, 5, 5], 500],
    [[6, 6, 6], 600],
    [[1, 1, 1, 1], 2000],
    [[1, 1, 1, 1, 1], 4000],
    [[1, 1, 1, 1, 1, 1], 8000],
    [[4, 4, 4, 4], 800],
    [[4, 4, 4, 4, 4], 1600],
    [[4, 4, 4, 4, 4, 4], 3200],
    [[5, 5, 5, 5], 1000],
    [[5, 5, 5, 5, 5], 2000],
    [[5, 5, 5, 5, 5, 5], 4000],
    [[1, 5], 150],
    [[1, 1, 5], 250],
    [[1, 1, 1, 5], 1050],
    [[2, 2, 2, 5], 250],
    [[2, 2, 2, 5, 5], 300],
    [[2, 2, 2, 3, 3, 3], 500],
  ])('scores %j as %i', (faces, expectedScore) => {
    const result = scoreSelectedDice(faces);

    expect(result).toMatchObject({
      valid: true,
      score: expectedScore,
    });
  });

  it.each<[DieFace[]]>([
    [[]],
    [[2]],
    [[2, 2]],
    [[3, 4, 6]],
    [[2, 2, 3, 3]],
    [[1, 2]],
    [[1, 5, 2, 3, 4, 6]],
  ])('rejects invalid selection %j', (faces) => {
    const result = scoreSelectedDice(faces);

    expect(result.valid).toBe(false);
    expect(result.score).toBe(0);
  });

  it('does not award straight or six-dice straight bonuses', () => {
    expect(scoreSelectedDice([1, 5])).toMatchObject({ valid: true, score: 150 });
    expect(scoreSelectedDice([1, 2, 3, 4, 5, 6]).valid).toBe(false);
  });

  it('validates selected faces as a subset of the current throw', () => {
    expect(validateSelectedFacesAgainstRoll([1, 5, 2, 3, 4, 6], [1, 5])).toMatchObject({
      valid: true,
      score: 150,
    });
    expect(validateSelectedFacesAgainstRoll([1, 5, 2, 3, 4, 6], [1, 1]).valid).toBe(false);
  });
});

describe('bust detection', () => {
  it.each<[DieFace[], boolean]>([
    [[2, 3, 4, 6, 2, 3], true],
    [[2, 2, 2, 3, 4, 6], false],
    [[1, 2, 3, 4, 6, 2], false],
    [[5, 2, 3, 4, 6, 2], false],
    [[2, 2, 3, 3, 4, 4], true],
  ])('detects bust=%s for roll %j', (faces, expectedBust) => {
    expect(isBust(faces)).toBe(expectedBust);
    expect(hasScoringMove(faces)).toBe(!expectedBust);
  });
});

describe('valid scoring selections', () => {
  it('enumerates partial scoring selections from the current roll', () => {
    const dice = createDiceFromFaces([1, 5, 2, 3, 4, 6]);
    const selections = getValidScoringSelections(dice);

    expect(selections).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ selectedFaces: [1], score: 100, remainingDiceCount: 5 }),
        expect.objectContaining({ selectedFaces: [5], score: 50, remainingDiceCount: 5 }),
        expect.objectContaining({ selectedFaces: [1, 5], score: 150, remainingDiceCount: 4 }),
      ]),
    );
  });

  it('identifies dice that can participate in at least one scoring selection', () => {
    const dice = createDiceFromFaces([2, 2, 2, 3, 4, 6]);

    expect(getPotentialScoringDieIds(dice)).toEqual(['die-0', 'die-1', 'die-2']);
  });
});
