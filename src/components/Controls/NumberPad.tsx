import { EMPTY } from '../../lib/sudoku';
import { useSudokuActions, useSudokuState } from '../../state';
import styles from './NumberPad.module.css';

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** On-screen digit buttons for touch devices or mouse-only play. */
export function NumberPad() {
  const { selected, cells } = useSudokuState();
  const { setCell } = useSudokuActions();
  const canEdit = selected !== null && cells[selected].kind !== 'given';

  const press = (value: number) => {
    if (selected !== null) setCell(selected, value);
  };

  return (
    <div className={styles.pad} role="group" aria-label="Number pad">
      {DIGITS.map((d) => (
        <button
          key={d}
          type="button"
          className={styles.key}
          disabled={!canEdit}
          // Keep focus on the board cell so keyboard play continues seamlessly.
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => press(d)}
        >
          {d}
        </button>
      ))}
      <button
        type="button"
        className={`${styles.key} ${styles.erase}`}
        disabled={!canEdit}
        onPointerDown={(e) => e.preventDefault()}
        onClick={() => press(EMPTY)}
        aria-label="Erase"
      >
        ⌫
      </button>
    </div>
  );
}
