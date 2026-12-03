import { CELL_COUNT, EMPTY } from './board';
import { countSolutions, randomSolvedGrid } from './solver';

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** Approximate number of clues left on the board for each difficulty. */
const TARGET_CLUES: Record<Difficulty, number> = {
  easy: 40,
  medium: 32,
  hard: 26,
};

export interface GeneratedPuzzle {
  puzzle: number[];
  solution: number[];
  difficulty: Difficulty;
}

/**
 * Generates a puzzle with exactly one solution:
 *  1. Build a random complete grid with the randomized backtracking solver.
 *  2. Visit cells in random order, removing each clue only if the puzzle
 *     still has a unique solution, until the target clue count is reached.
 */
export function generatePuzzle(difficulty: Difficulty, random: () => number = Math.random): GeneratedPuzzle {
  const solution = randomSolvedGrid(random);
  const puzzle = solution.slice();
  const target = TARGET_CLUES[difficulty];

  const order = Array.from({ length: CELL_COUNT }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  let clues = CELL_COUNT;
  for (const index of order) {
    if (clues <= target) break;
    const saved = puzzle[index];
    puzzle[index] = EMPTY;
    if (countSolutions(puzzle, 2, { maxNodes: 200_000 }) === 1) {
      clues--;
    } else {
      puzzle[index] = saved; // removing this clue breaks uniqueness: keep it
    }
  }

  return { puzzle, solution, difficulty };
}
