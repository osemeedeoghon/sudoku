import { describe, expect, it } from 'vitest';
import {
  countSolutions,
  findConflicts,
  generatePuzzle,
  isComplete,
  parsePuzzle,
  solve,
  type Difficulty,
} from '..';

const CLASSIC = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79';
const CLASSIC_SOLUTION = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';
// "AI Escargot"-style very hard puzzle
const HARD = '1....7.9..3..2...8..96..5....53..9...1..8...26....4...3......1..4......7..7...3..';

const toBoard = (s: string) => {
  const r = parsePuzzle(s);
  if (!r.ok) throw new Error(r.error);
  return r.board;
};

/** Deterministic PRNG so generator tests are reproducible. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('parsePuzzle', () => {
  it('parses an 81-char string with dots', () => {
    const r = parsePuzzle(CLASSIC);
    expect(r.ok && r.board.length).toBe(81);
  });

  it('ignores grid decoration, whitespace, and commas', () => {
    const pretty = `5 3 . | . 7 . | . . .
6 . . | 1 9 5 | . . .
. 9 8 | . . . | . 6 .
------+-------+------
8 . . | . 6 . | . . 3
4 . . | 8 . 3 | . . 1
7 . . | . 2 . | . . 6
------+-------+------
. 6 . | . . . | 2 8 .
. . . | 4 1 9 | . . 5
. . . | . 8 . | . 7 9`;
    expect(parsePuzzle(pretty)).toEqual(parsePuzzle(CLASSIC));
    expect(parsePuzzle(CLASSIC.replace(/\./g, '0').split('').join(','))).toEqual(parsePuzzle(CLASSIC));
  });

  it('reports wrong cell counts and letters helpfully', () => {
    const short = parsePuzzle(CLASSIC.slice(0, 80));
    expect(short.ok).toBe(false);
    expect(!short.ok && short.error).toMatch(/Found 80 cells/);
    expect(parsePuzzle('')).toMatchObject({ ok: false });
    expect(parsePuzzle('abc')).toMatchObject({ ok: false });
  });
});

describe('solve', () => {
  it('solves the classic puzzle', () => {
    const r = solve(toBoard(CLASSIC));
    expect(r.status).toBe('solved');
    expect(r.status === 'solved' && r.solution.join('')).toBe(CLASSIC_SOLUTION);
  });

  it('solves a very hard puzzle quickly', () => {
    const start = performance.now();
    const r = solve(toBoard(HARD));
    expect(r.status).toBe('solved');
    expect(r.status === 'solved' && isComplete(r.solution)).toBe(true);
    expect(performance.now() - start).toBeLessThan(1000);
  });

  it('never changes the original clues', () => {
    const board = toBoard(CLASSIC);
    const r = solve(board);
    if (r.status !== 'solved') throw new Error('expected solved');
    board.forEach((v, i) => v !== 0 && expect(r.solution[i]).toBe(v));
  });

  it('flags rule conflicts with the offending cells', () => {
    const board = toBoard(CLASSIC);
    board[2] = 5; // row 1 already has a 5 at index 0
    const r = solve(board);
    expect(r).toMatchObject({ status: 'invalid', reason: 'conflict' });
    expect(r.status === 'invalid' && r.reason === 'conflict' && r.conflicts).toEqual([0, 2]);
  });

  it('detects puzzles with no conflicts but no solution', () => {
    // Row 1 has 1-8 in cols 1-8; column 9 has a 9 lower down, so cell (1,9) has no candidate.
    const board = new Array(81).fill(0);
    for (let c = 0; c < 8; c++) board[c] = c + 1;
    board[9 * 4 + 8] = 9;
    expect(findConflicts(board).size).toBe(0);
    expect(solve(board).status).toBe('unsolvable');
  });

  it('rejects malformed input', () => {
    expect(solve([1, 2, 3])).toMatchObject({ status: 'invalid', reason: 'malformed' });
    expect(solve(new Array(81).fill(10))).toMatchObject({ status: 'invalid', reason: 'malformed' });
  });

  it('solves an empty board', () => {
    const r = solve(new Array(81).fill(0));
    expect(r.status === 'solved' && isComplete(r.solution)).toBe(true);
  });

  it('reports gave-up when the node budget is exhausted', () => {
    expect(solve(toBoard(HARD), { maxNodes: 5 }).status).toBe('gave-up');
  });
});

describe('countSolutions', () => {
  it('distinguishes unique from multiple solutions', () => {
    expect(countSolutions(toBoard(CLASSIC))).toBe(1);
    expect(countSolutions(new Array(81).fill(0))).toBe(2);
  });
});

describe('generatePuzzle', () => {
  it.each<[Difficulty, number]>([
    ['easy', 40],
    ['medium', 32],
    ['hard', 26],
  ])('generates a uniquely-solvable %s puzzle', (difficulty, target) => {
    const random = mulberry32(42);
    const { puzzle, solution } = generatePuzzle(difficulty, random);
    const clues = puzzle.filter((v) => v !== 0).length;

    expect(isComplete(solution)).toBe(true);
    expect(clues).toBeGreaterThanOrEqual(target);
    expect(clues).toBeLessThanOrEqual(target + 6);
    expect(countSolutions(puzzle)).toBe(1);
    puzzle.forEach((v, i) => v !== 0 && expect(solution[i]).toBe(v));
    const solved = solve(puzzle);
    expect(solved.status === 'solved' && solved.solution).toEqual(solution);
  });
});
