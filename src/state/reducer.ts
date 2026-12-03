import { CELL_COUNT, EMPTY, isComplete } from '../lib/sudoku';
import { selectValues } from './selectors';
import type { CellState, SudokuAction, SudokuState } from './types';

const emptyCells = (): CellState[] => Array.from({ length: CELL_COUNT }, () => ({ value: EMPTY, kind: 'user' }));

export const initialState: SudokuState = {
  cells: emptyCells(),
  selected: null,
  difficulty: 'medium',
  status: null,
  isPasteOpen: false,
};

/**
 * Single source of truth for every state transition. The reducer is pure:
 * anything random or expensive (generating, solving, parsing) happens in the
 * action creators in `actions.ts`, which dispatch the finished result here.
 */
export function sudokuReducer(state: SudokuState, action: SudokuAction): SudokuState {
  switch (action.type) {
    case 'cell/select':
      return state.selected === action.index ? state : { ...state, selected: action.index };

    case 'cell/set': {
      const { index, value } = action;
      const current = state.cells[index];
      if (!current || current.kind === 'given' || current.value === value) return state;

      const cells = state.cells.slice();
      cells[index] = { value, kind: 'user' };

      const values = selectValues({ ...state, cells });
      const status = isComplete(values)
        ? { tone: 'success' as const, text: 'Puzzle complete — nicely done!' }
        : null; // any edit dismisses the previous message
      return { ...state, cells, status };
    }

    case 'board/load':
      return {
        ...state,
        cells: action.board.map((value) => ({ value, kind: value === EMPTY ? 'user' : 'given' })),
        selected: null,
        status: action.status,
      };

    case 'board/solved':
      return {
        ...state,
        cells: state.cells.map((cell, i) =>
          cell.value === EMPTY ? { value: action.solution[i], kind: 'solved' } : cell,
        ),
        status: action.status,
      };

    case 'board/clear':
      return { ...state, cells: emptyCells(), selected: null, status: null };

    case 'status/set':
      return { ...state, status: action.status };

    case 'difficulty/set':
      return { ...state, difficulty: action.difficulty };

    case 'paste/open':
      return { ...state, isPasteOpen: true };

    case 'paste/close':
      return { ...state, isPasteOpen: false };

    default: {
      const exhaustive: never = action;
      return exhaustive;
    }
  }
}
