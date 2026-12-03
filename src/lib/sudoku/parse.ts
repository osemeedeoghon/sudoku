import { CELL_COUNT, EMPTY } from './board';

export type ParseResult = { ok: true; board: number[] } | { ok: false; error: string };

const BLANK_CHARS = new Set(['0', '.', '_', '*', '?']);

/**
 * Parses pasted Sudoku text into a board. It is deliberately forgiving:
 *
 *   - digits 1–9 are clues; `0 . _ * ?` are blanks
 *   - whitespace, newlines, commas, and grid decoration (`| + -` etc.) are ignored
 *
 * So all of these work:
 *   "530070000600195000..."         (81-char line)
 *   "5 3 . | . 7 . | . . ."         (pretty-printed rows)
 *   "5,3,0,0,7,0,0,0,0\n6,0,0,..."  (CSV)
 */
export function parsePuzzle(text: string): ParseResult {
  const trimmed = text.trim();
  if (trimmed === '') {
    return { ok: false, error: 'Paste a puzzle first. Use digits 1–9 for clues and 0 or . for blanks.' };
  }

  const board: number[] = [];
  for (const ch of trimmed) {
    if (ch >= '1' && ch <= '9') board.push(Number(ch));
    else if (BLANK_CHARS.has(ch)) board.push(EMPTY);
    else if (/[A-Za-z]/.test(ch)) {
      return { ok: false, error: `Unexpected character "${ch}". Use digits 1–9 for clues and 0 or . for blanks.` };
    }
    // anything else (spaces, separators, punctuation) is decoration
  }

  if (board.length !== CELL_COUNT) {
    const diff = board.length - CELL_COUNT;
    const hint = diff < 0 ? `${-diff} missing` : `${diff} too many`;
    return {
      ok: false,
      error: `Found ${board.length} cells (${hint}), but a Sudoku needs exactly ${CELL_COUNT}. Use 0 or . for blank cells.`,
    };
  }

  return { ok: true, board };
}

/** Serializes a board as a compact 81-character string (blanks as "."). */
export function serializeBoard(board: readonly number[]): string {
  return board.map((v) => (v === EMPTY ? '.' : String(v))).join('');
}
