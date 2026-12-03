import { BOX_OF, CELL_COUNT, COL_OF, EMPTY, ROW_OF, findConflicts, isWellFormed, type Board } from './board';

/**
 * Backtracking solver.
 *
 * Candidates for each row / column / box are tracked as 9-bit masks (bit d set
 * = digit d already used). At every step the search picks the empty cell with
 * the fewest remaining candidates ("minimum remaining values"), tries each
 * candidate in turn, recurses, and undoes the placement on failure. This keeps
 * plain backtracking but prunes the tree enough to solve even very hard
 * puzzles in milliseconds.
 */

export type SolveResult =
  | { status: 'solved'; solution: number[] }
  | { status: 'invalid'; reason: 'malformed' }
  | { status: 'invalid'; reason: 'conflict'; conflicts: number[] }
  | { status: 'unsolvable' }
  | { status: 'gave-up' };

export interface SearchOptions {
  /** Safety valve: abort after this many search nodes so the UI never hangs. */
  maxNodes?: number;
  /** Random source in [0, 1). When given, candidates are tried in shuffled order. */
  random?: () => number;
}

const DEFAULT_MAX_NODES = 2_000_000;
const ALL_DIGITS = 0b11_1111_1110; // bits 1..9

interface SearchState {
  cells: number[];
  rows: number[];
  cols: number[];
  boxes: number[];
  nodes: number;
  maxNodes: number;
  aborted: boolean;
  random?: () => number;
}

function popcount(mask: number): number {
  let n = 0;
  while (mask) {
    mask &= mask - 1;
    n++;
  }
  return n;
}

function digitsOf(mask: number): number[] {
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (mask & (1 << d)) out.push(d);
  return out;
}

function shuffleInPlace<T>(arr: T[], random: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Builds the bitmask state. Returns null if the givens already conflict. */
function createState(board: Board, options: SearchOptions): SearchState | null {
  const state: SearchState = {
    cells: board.slice(),
    rows: new Array(9).fill(0),
    cols: new Array(9).fill(0),
    boxes: new Array(9).fill(0),
    nodes: 0,
    maxNodes: options.maxNodes ?? DEFAULT_MAX_NODES,
    aborted: false,
    random: options.random,
  };
  for (let i = 0; i < CELL_COUNT; i++) {
    const v = state.cells[i];
    if (v === EMPTY) continue;
    const bit = 1 << v;
    const r = ROW_OF[i];
    const c = COL_OF[i];
    const b = BOX_OF[i];
    if (state.rows[r] & bit || state.cols[c] & bit || state.boxes[b] & bit) return null;
    state.rows[r] |= bit;
    state.cols[c] |= bit;
    state.boxes[b] |= bit;
  }
  return state;
}

/**
 * Depth-first backtracking search. Calls `onSolution` for every complete grid
 * found; returning `true` from it stops the search.
 * Returns true if the search was stopped (by the callback or the node budget).
 */
function search(state: SearchState, onSolution: (cells: number[]) => boolean): boolean {
  if (++state.nodes > state.maxNodes) {
    state.aborted = true;
    return true;
  }

  // Choose the most constrained empty cell.
  let best = -1;
  let bestMask = 0;
  let bestCount = 10;
  for (let i = 0; i < CELL_COUNT; i++) {
    if (state.cells[i] !== EMPTY) continue;
    const mask = ALL_DIGITS & ~(state.rows[ROW_OF[i]] | state.cols[COL_OF[i]] | state.boxes[BOX_OF[i]]);
    const count = popcount(mask);
    if (count === 0) return false; // dead end: backtrack
    if (count < bestCount) {
      best = i;
      bestMask = mask;
      bestCount = count;
      if (count === 1) break;
    }
  }

  if (best === -1) return onSolution(state.cells.slice());

  const r = ROW_OF[best];
  const c = COL_OF[best];
  const b = BOX_OF[best];
  const candidates = digitsOf(bestMask);
  if (state.random) shuffleInPlace(candidates, state.random);

  for (const d of candidates) {
    const bit = 1 << d;
    state.cells[best] = d;
    state.rows[r] |= bit;
    state.cols[c] |= bit;
    state.boxes[b] |= bit;

    const stop = search(state, onSolution);

    state.cells[best] = EMPTY;
    state.rows[r] &= ~bit;
    state.cols[c] &= ~bit;
    state.boxes[b] &= ~bit;

    if (stop) return true;
  }
  return false;
}

/** Solves a board, reporting *why* it failed when it can't. */
export function solve(board: readonly unknown[], options: SearchOptions = {}): SolveResult {
  if (!isWellFormed(board)) return { status: 'invalid', reason: 'malformed' };

  const conflicts = findConflicts(board);
  if (conflicts.size > 0) {
    return { status: 'invalid', reason: 'conflict', conflicts: [...conflicts].sort((a, b) => a - b) };
  }

  const state = createState(board, options);
  if (!state) return { status: 'invalid', reason: 'conflict', conflicts: [] };

  let solution: number[] | null = null;
  search(state, (cells) => {
    solution = cells;
    return true;
  });

  if (solution) return { status: 'solved', solution };
  if (state.aborted) return { status: 'gave-up' };
  return { status: 'unsolvable' };
}

/**
 * Counts solutions up to `limit` (default 2, which is all you need to check
 * uniqueness). Returns null if the board is malformed/conflicting or the node
 * budget ran out before the answer was certain.
 */
export function countSolutions(board: Board, limit = 2, options: SearchOptions = {}): number | null {
  if (!isWellFormed(board) || findConflicts(board).size > 0) return null;
  const state = createState(board, options);
  if (!state) return null;

  let count = 0;
  search(state, () => ++count >= limit);
  if (state.aborted && count < limit) return null;
  return count;
}

export function hasUniqueSolution(board: Board, options: SearchOptions = {}): boolean {
  return countSolutions(board, 2, options) === 1;
}

/** Produces a random, fully-filled valid grid (used by the generator). */
export function randomSolvedGrid(random: () => number): number[] {
  const result = solve(new Array(CELL_COUNT).fill(EMPTY), { random });
  if (result.status !== 'solved') {
    // An empty grid always has solutions; this is unreachable in practice.
    throw new Error('Failed to build a solved grid');
  }
  return result.solution;
}
