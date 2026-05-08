import { DICE_FACES } from '../data/diceFaces';
import type { Die, DieFace, ScoreSelectionResult, ValidScoringSelection } from './types';

type FaceCounts = Record<DieFace, number>;

export function scoreGroup(face: DieFace, count: number): number {
  if (count === 0) return 0;

  if (count >= 3) {
    const base = face === 1 ? 1000 : face * 100;
    return base * 2 ** (count - 3);
  }

  if (face === 1) return count * 100;
  if (face === 5) return count * 50;

  return 0;
}

export function scoreSelectedDice(selectedFaces: readonly DieFace[]): ScoreSelectionResult {
  if (selectedFaces.length === 0) {
    return invalid('Select at least one die.');
  }

  const counts = countFaces(selectedFaces);
  let score = 0;

  for (const face of DICE_FACES) {
    const count = counts[face];
    const groupScore = scoreGroup(face, count);

    if (count > 0 && groupScore === 0) {
      return invalid('Every selected die must contribute to the score.');
    }

    score += groupScore;
  }

  if (score <= 0) {
    return invalid('Selected dice do not score.');
  }

  return { valid: true, score };
}

export function validateSelectedFacesAgainstRoll(
  rollFaces: readonly DieFace[],
  selectedFaces: readonly DieFace[],
): ScoreSelectionResult {
  if (!isSubsetByFaceCount(rollFaces, selectedFaces)) {
    return invalid('Selected dice must be part of the current roll.');
  }

  return scoreSelectedDice(selectedFaces);
}

export function scoreSelectedDiceById(
  currentRoll: readonly Die[],
  selectedDieIds: readonly string[],
): ScoreSelectionResult {
  if (selectedDieIds.length === 0) {
    return invalid('Select at least one die.');
  }

  if (new Set(selectedDieIds).size !== selectedDieIds.length) {
    return invalid('The same die cannot be selected more than once.');
  }

  const diceById = new Map(currentRoll.map((die) => [die.id, die]));
  const selectedDice: Die[] = [];

  for (const dieId of selectedDieIds) {
    const die = diceById.get(dieId);

    if (!die || die.locked) {
      return invalid('Selected dice must be active dice from the current roll.');
    }

    selectedDice.push(die);
  }

  return scoreSelectedDice(selectedDice.map((die) => die.face));
}

export function getValidScoringSelections(currentRoll: readonly Die[]): ValidScoringSelection[] {
  const activeDice = currentRoll.filter((die) => !die.locked);
  const selections: ValidScoringSelection[] = [];
  const subsetCount = 2 ** activeDice.length;

  for (let mask = 1; mask < subsetCount; mask += 1) {
    const selectedDice = activeDice.filter((_, index) => (mask & (1 << index)) !== 0);
    const selectedDieIds = selectedDice.map((die) => die.id);
    const result = scoreSelectedDiceById(currentRoll, selectedDieIds);

    if (result.valid) {
      const remainingDiceCount = activeDice.length - selectedDice.length;

      selections.push({
        selectedDieIds,
        selectedFaces: selectedDice.map((die) => die.face),
        score: result.score,
        remainingDiceCount,
        hotDice: remainingDiceCount === 0,
      });
    }
  }

  return selections.sort((a, b) => b.score - a.score || b.selectedDieIds.length - a.selectedDieIds.length);
}

export function getPotentialScoringDieIds(currentRoll: readonly Die[]): string[] {
  const scoringDieIds = new Set<string>();

  for (const selection of getValidScoringSelections(currentRoll)) {
    for (const dieId of selection.selectedDieIds) {
      scoringDieIds.add(dieId);
    }
  }

  return [...scoringDieIds];
}

export function hasScoringMove(faces: readonly DieFace[]): boolean {
  const counts = countFaces(faces);

  return counts[1] > 0 || counts[5] > 0 || DICE_FACES.some((face) => counts[face] >= 3);
}

export function isBust(faces: readonly DieFace[]): boolean {
  return !hasScoringMove(faces);
}

export function countFaces(faces: readonly DieFace[]): FaceCounts {
  const counts = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
  } satisfies FaceCounts;

  for (const face of faces) {
    counts[face] += 1;
  }

  return counts;
}

function isSubsetByFaceCount(
  rollFaces: readonly DieFace[],
  selectedFaces: readonly DieFace[],
): boolean {
  const rollCounts = countFaces(rollFaces);
  const selectedCounts = countFaces(selectedFaces);

  return DICE_FACES.every((face) => selectedCounts[face] <= rollCounts[face]);
}

function invalid(reason: string): ScoreSelectionResult {
  return {
    valid: false,
    score: 0,
    reason,
  };
}
