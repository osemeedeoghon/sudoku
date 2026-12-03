import type { Difficulty } from '../lib/sudoku';

/**
 * - given:  clue from a generated or pasted puzzle (read-only)
 * - user:   typed by the player
 * - solved: filled in by the solver
 */
export type CellKind = 'given' | 'user' | 'solved';

export interface CellState {
  value: number; // 0 = empty
  kind: CellKind;
}

export type StatusTone = 'info' | 'success' | 'warning' | 'error';

export interface StatusMessage {
  tone: StatusTone;
  text: string;
  /** Cells the message refers to (e.g. conflicts), highlighted in the grid. */
  cells?: number[];
}

export interface SudokuState {
  /** Puzzle data */
  cells: CellState[];

  /** UI state */
  selected: number | null;
  difficulty: Difficulty;
  status: StatusMessage | null;
  isPasteOpen: boolean;
}

export type SudokuAction =
  | { type: 'cell/select'; index: number | null }
  | { type: 'cell/set'; index: number; value: number }
  | { type: 'board/load'; board: readonly number[]; status: StatusMessage | null }
  | { type: 'board/solved'; solution: readonly number[]; status: StatusMessage }
  | { type: 'board/clear' }
  | { type: 'status/set'; status: StatusMessage | null }
  | { type: 'difficulty/set'; difficulty: Difficulty }
  | { type: 'paste/open' }
  | { type: 'paste/close' };
