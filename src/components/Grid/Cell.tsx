import { memo, type ChangeEvent, type KeyboardEvent, type Ref } from 'react';
import { BOX, COL_OF, EMPTY, ROW_OF } from '../../lib/sudoku';
import type { CellKind } from '../../state';
import styles from './Cell.module.css';

export interface CellProps {
  index: number;
  value: number;
  kind: CellKind;
  isSelected: boolean;
  isPeer: boolean;
  isSameValue: boolean;
  isConflict: boolean;
  inputRef: Ref<HTMLInputElement>;
  onFocusCell: (index: number) => void;
  onKeyDownCell: (index: number, event: KeyboardEvent<HTMLInputElement>) => void;
  onChangeCell: (index: number, value: number) => void;
}

const KIND_LABEL: Record<CellKind, string> = { given: 'clue', user: 'your entry', solved: 'solved' };

/** One square of the board. Purely presentational: it reports intent upward. */
export const Cell = memo(function Cell({
  index,
  value,
  kind,
  isSelected,
  isPeer,
  isSameValue,
  isConflict,
  inputRef,
  onFocusCell,
  onKeyDownCell,
  onChangeCell,
}: CellProps) {
  const row = ROW_OF[index];
  const col = COL_OF[index];
  const isGiven = kind === 'given' && value !== EMPTY;

  const className = [
    styles.cell,
    styles[kind],
    col % BOX === BOX - 1 && col !== 8 ? styles.boxRight : '',
    row % BOX === BOX - 1 && row !== 8 ? styles.boxBottom : '',
    isPeer ? styles.peer : '',
    isSameValue ? styles.same : '',
    isSelected ? styles.selected : '',
    isConflict ? styles.conflict : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    // Fallback for soft keyboards that don't report keys in keydown.
    const digit = e.target.value.replace(/[^1-9]/g, '').slice(-1);
    onChangeCell(index, digit ? Number(digit) : EMPTY);
  };

  const label =
    `Row ${row + 1}, column ${col + 1}` +
    (value === EMPTY ? ', empty' : `, ${value}, ${KIND_LABEL[kind]}`) +
    (isConflict ? ', conflict' : '');

  return (
    <input
      ref={inputRef}
      className={className}
      value={value === EMPTY ? '' : String(value)}
      readOnly={isGiven}
      inputMode="numeric"
      autoComplete="off"
      maxLength={2}
      aria-label={label}
      aria-invalid={isConflict || undefined}
      onFocus={() => onFocusCell(index)}
      onKeyDown={(e) => onKeyDownCell(index, e)}
      onChange={handleChange}
    />
  );
});
