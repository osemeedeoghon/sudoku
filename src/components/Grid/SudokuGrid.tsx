import { useCallback, useMemo, useRef, type KeyboardEvent } from 'react';
import { BOX_OF, CELL_COUNT, COL_OF, EMPTY, ROW_OF } from '../../lib/sudoku';
import { selectConflicts, useSudokuActions, useSudokuState } from '../../state';
import { Cell } from './Cell';
import styles from './SudokuGrid.module.css';

const MOVES: Record<string, [dRow: number, dCol: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/**
 * The 9x9 board. Reads cells from the store, derives highlights (selection,
 * peers, matching digits, conflicts), and translates keyboard input into
 * store actions.
 */
export function SudokuGrid() {
  const { cells, selected } = useSudokuState();
  const { selectCell, setCell } = useSudokuActions();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const conflicts = useMemo(() => selectConflicts({ cells }), [cells]);

  // One stable ref callback per cell so memoized <Cell>s don't re-render needlessly.
  const refSetters = useMemo(
    () =>
      Array.from({ length: CELL_COUNT }, (_, i) => (el: HTMLInputElement | null) => {
        inputs.current[i] = el;
      }),
    [],
  );

  const focusCell = useCallback((index: number) => inputs.current[index]?.focus(), []);

  const handleKeyDown = useCallback(
    (index: number, e: KeyboardEvent<HTMLInputElement>) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const move = MOVES[e.key];
      if (move) {
        e.preventDefault();
        const row = (ROW_OF[index] + move[0] + 9) % 9;
        const col = (COL_OF[index] + move[1] + 9) % 9;
        focusCell(row * 9 + col);
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        setCell(index, Number(e.key));
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0' || e.key === '.') {
        e.preventDefault();
        setCell(index, EMPTY);
      }
    },
    [focusCell, setCell],
  );

  const selectedValue = selected === null ? EMPTY : cells[selected].value;

  return (
    <div className={styles.frame}>
      <div className={styles.grid} role="group" aria-label="Sudoku board. Use arrow keys to move and digits to fill.">
        {Array.from({ length: CELL_COUNT }, (_, i) => {
          const cell = cells[i];
          const isPeer =
            selected !== null &&
            i !== selected &&
            (ROW_OF[i] === ROW_OF[selected] || COL_OF[i] === COL_OF[selected] || BOX_OF[i] === BOX_OF[selected]);
          return (
            <Cell
              key={i}
              index={i}
              value={cell.value}
              kind={cell.kind}
              isSelected={i === selected}
              isPeer={isPeer}
              isSameValue={selectedValue !== EMPTY && i !== selected && cell.value === selectedValue}
              isConflict={conflicts.has(i)}
              inputRef={refSetters[i]}
              onFocusCell={selectCell}
              onKeyDownCell={handleKeyDown}
              onChangeCell={setCell}
            />
          );
        })}
      </div>
    </div>
  );
}
