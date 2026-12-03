import {
  countFilled,
  countSolutions,
  describeCell,
  findConflicts,
  generatePuzzle,
  parsePuzzle,
  solve,
  type Difficulty,
} from '../lib/sudoku';
import { selectValues } from './selectors';
import type { StatusMessage, SudokuAction, SudokuState } from './types';

/**
 * Action creators ("thunks"): they read the current state, call the pure
 * Sudoku logic, and dispatch the outcome. Keeping them outside components
 * means the UI only ever says *what* the user wants, never *how* it's done.
 */

type Dispatch = (action: SudokuAction) => void;
type GetState = () => SudokuState;

const conflictMessage = (cells: number[]): StatusMessage => {
  const first = cells[0];
  const where = first === undefined ? '' : ` (first clash at ${describeCell(first)})`;
  return {
    tone: 'error',
    text: `This puzzle breaks Sudoku rules: the highlighted cells repeat a digit in the same row, column, or box${where}. Fix them and try again.`,
    cells,
  };
};

export function createActions(dispatch: Dispatch, getState: GetState) {
  const actions = {
    selectCell(index: number | null) {
      dispatch({ type: 'cell/select', index });
    },

    setCell(index: number, value: number) {
      dispatch({ type: 'cell/set', index, value });
    },

    setDifficulty(difficulty: Difficulty) {
      dispatch({ type: 'difficulty/set', difficulty });
    },

    newPuzzle(difficulty: Difficulty = getState().difficulty) {
      const { puzzle } = generatePuzzle(difficulty);
      const clues = countFilled(puzzle);
      dispatch({
        type: 'board/load',
        board: puzzle,
        status: { tone: 'info', text: `New ${difficulty} puzzle with ${clues} clues. Good luck!` },
      });
    },

    solveBoard() {
      const values = selectValues(getState());
      const filled = countFilled(values);

      if (filled === 0) {
        dispatch({
          type: 'status/set',
          status: { tone: 'warning', text: 'The board is empty. Generate a puzzle, paste one, or type some clues first.' },
        });
        return;
      }

      const result = solve(values);
      switch (result.status) {
        case 'solved': {
          const unique = countSolutions(values, 2) === 1;
          const text = unique
            ? 'Solved!'
            : filled < 17
              ? 'Solved — but with fewer than 17 clues this puzzle has many solutions. Showing one of them.'
              : 'Solved — note this puzzle has more than one solution. Showing one of them.';
          dispatch({ type: 'board/solved', solution: result.solution, status: { tone: unique ? 'success' : 'warning', text } });
          return;
        }
        case 'invalid':
          dispatch({
            type: 'status/set',
            status:
              result.reason === 'conflict'
                ? conflictMessage(result.conflicts)
                : { tone: 'error', text: 'The board data is malformed and could not be read.' },
          });
          return;
        case 'unsolvable': {
          const hasUserEntries = getState().cells.some((c) => c.kind === 'user' && c.value !== 0);
          dispatch({
            type: 'status/set',
            status: {
              tone: 'error',
              text: hasUserEntries
                ? 'No solution exists from this position. Nothing breaks the rules yet, but some entries lead to a dead end — try removing a few of your own numbers.'
                : 'This puzzle has no solution. The clues don’t break any rule directly, but they contradict each other further down the line.',
            },
          });
          return;
        }
        case 'gave-up':
          dispatch({
            type: 'status/set',
            status: { tone: 'error', text: 'The solver gave up after searching too long. Double-check the clues and try again.' },
          });
          return;
      }
    },

    dismissStatus() {
      dispatch({ type: 'status/set', status: null });
    },

    clearBoard() {
      dispatch({ type: 'board/clear' });
    },

    openPaste() {
      dispatch({ type: 'paste/open' });
    },

    closePaste() {
      dispatch({ type: 'paste/close' });
    },

    /**
     * Loads pasted text. Returns an error string for the dialog to show if the
     * text can't be read; otherwise loads the board (and optionally solves it).
     */
    loadFromText(text: string, { solveAfter }: { solveAfter: boolean }): string | null {
      const parsed = parsePuzzle(text);
      if (!parsed.ok) return parsed.error;

      const conflicts = [...findConflicts(parsed.board)].sort((a, b) => a - b);
      const clues = countFilled(parsed.board);
      dispatch({
        type: 'board/load',
        board: parsed.board,
        status:
          conflicts.length > 0
            ? conflictMessage(conflicts)
            : { tone: 'info', text: `Puzzle loaded with ${clues} clues.` },
      });
      dispatch({ type: 'paste/close' });

      if (solveAfter && conflicts.length === 0) actions.solveBoard();
      return null;
    },
  };
  return actions;
}

export type SudokuActions = ReturnType<typeof createActions>;
