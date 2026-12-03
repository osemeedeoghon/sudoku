import { EMPTY, findConflicts } from '../lib/sudoku';
import type { SudokuState } from './types';

/** Selectors derive data from state so it never has to be stored twice. */

export const selectValues = (state: Pick<SudokuState, 'cells'>): number[] => state.cells.map((c) => c.value);

export const selectConflicts = (state: Pick<SudokuState, 'cells'>): Set<number> => findConflicts(selectValues(state));

export const selectIsEmpty = (state: Pick<SudokuState, 'cells'>): boolean => state.cells.every((c) => c.value === EMPTY);

export const selectHasSolverCells = (state: Pick<SudokuState, 'cells'>): boolean =>
  state.cells.some((c) => c.kind === 'solved');
