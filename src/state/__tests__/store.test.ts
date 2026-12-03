import { describe, expect, it } from 'vitest';
import { createActions } from '../actions';
import { initialState, sudokuReducer } from '../reducer';
import { selectValues } from '../selectors';
import type { SudokuAction, SudokuState } from '../types';

const CLASSIC = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79';

/** Minimal store harness: runs the real reducer and action creators without React. */
function createStore(state: SudokuState = initialState) {
  let current = state;
  const dispatch = (action: SudokuAction) => {
    current = sudokuReducer(current, action);
  };
  const actions = createActions(dispatch, () => current);
  return { actions, get state() { return current; } };
}

describe('store', () => {
  it('loads pasted text as givens and solves it', () => {
    const store = createStore();
    expect(store.actions.loadFromText(CLASSIC, { solveAfter: true })).toBeNull();
    expect(store.state.status?.tone).toBe('success');
    expect(store.state.cells.every((c) => c.value !== 0)).toBe(true);
    expect(store.state.cells[0]).toEqual({ value: 5, kind: 'given' });
    expect(store.state.cells[2].kind).toBe('solved');
  });

  it('returns a parse error without touching the board', () => {
    const store = createStore();
    expect(store.actions.loadFromText('123', { solveAfter: false })).toMatch(/Found 3 cells/);
    expect(store.state).toBe(initialState);
  });

  it('reports conflicts instead of solving', () => {
    const store = createStore();
    store.actions.loadFromText('55' + '.'.repeat(79), { solveAfter: true });
    expect(store.state.status).toMatchObject({ tone: 'error', cells: [0, 1] });
    expect(store.state.cells.some((c) => c.kind === 'solved')).toBe(false);
  });

  it('warns when solving an empty board', () => {
    const store = createStore();
    store.actions.solveBoard();
    expect(store.state.status?.tone).toBe('warning');
  });

  it('protects given cells from edits', () => {
    const store = createStore();
    store.actions.loadFromText(CLASSIC, { solveAfter: false });
    store.actions.setCell(0, 9);
    expect(store.state.cells[0].value).toBe(5);
    store.actions.setCell(2, 4);
    expect(store.state.cells[2]).toEqual({ value: 4, kind: 'user' });
  });

  it('generates a new puzzle at the chosen difficulty and clears it', () => {
    const store = createStore();
    store.actions.setDifficulty('easy');
    store.actions.newPuzzle();
    const clues = selectValues(store.state).filter(Boolean).length;
    expect(clues).toBeGreaterThanOrEqual(40);
    expect(store.state.status?.text).toMatch(/easy/);
    store.actions.clearBoard();
    expect(selectValues(store.state).every((v) => v === 0)).toBe(true);
  });
});
