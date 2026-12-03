/**
 * Core board primitives. A board is a flat array of 81 numbers in row-major
 * order, where 0 means "empty" and 1–9 are placed digits.
 *
 * Everything in `src/lib/sudoku` is pure TypeScript with no React imports,
 * so it can be tested and reused independently of the UI.
 */

export type Board = readonly number[];

export const SIZE = 9;
export const BOX = 3;
export const CELL_COUNT = SIZE * SIZE;
export const EMPTY = 0;

/** Precomputed lookups: which row / column / 3x3 box each cell index belongs to. */
export const ROW_OF: readonly number[] = Array.from({ length: CELL_COUNT }, (_, i) => Math.floor(i / SIZE));
export const COL_OF: readonly number[] = Array.from({ length: CELL_COUNT }, (_, i) => i % SIZE);
export const BOX_OF: readonly number[] = Array.from(
  { length: CELL_COUNT },
  (_, i) => Math.floor(ROW_OF[i] / BOX) * BOX + Math.floor(COL_OF[i] / BOX),
);

/** For each cell, the 20 other cells that share its row, column, or box. */
export const PEERS: readonly (readonly number[])[] = Array.from({ length: CELL_COUNT }, (_, i) => {
  const peers: number[] = [];
  for (let j = 0; j < CELL_COUNT; j++) {
    if (j !== i && (ROW_OF[j] === ROW_OF[i] || COL_OF[j] === COL_OF[i] || BOX_OF[j] === BOX_OF[i])) {
      peers.push(j);
    }
  }
  return peers;
});

export function emptyBoard(): number[] {
  return new Array<number>(CELL_COUNT).fill(EMPTY);
}

/** True when `board` has exactly 81 integer entries in the range 0–9. */
export function isWellFormed(board: readonly unknown[]): board is Board {
  return (
    board.length === CELL_COUNT &&
    board.every((v) => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= SIZE)
  );
}

/**
 * Returns the indices of every filled cell that clashes with another filled
 * cell in the same row, column, or box. An empty set means no rule is broken
 * (it does NOT mean the puzzle is solvable).
 */
export function findConflicts(board: Board): Set<number> {
  const conflicts = new Set<number>();
  for (let i = 0; i < CELL_COUNT; i++) {
    const v = board[i];
    if (v === EMPTY) continue;
    for (const p of PEERS[i]) {
      if (board[p] === v) {
        conflicts.add(i);
        conflicts.add(p);
      }
    }
  }
  return conflicts;
}

export function countFilled(board: Board): number {
  let n = 0;
  for (const v of board) if (v !== EMPTY) n++;
  return n;
}

/** Every cell filled and no conflicts. */
export function isComplete(board: Board): boolean {
  return countFilled(board) === CELL_COUNT && findConflicts(board).size === 0;
}

/** Human-friendly "row 3, column 7" label for a cell index (1-based). */
export function describeCell(index: number): string {
  return `row ${ROW_OF[index] + 1}, column ${COL_OF[index] + 1}`;
}
