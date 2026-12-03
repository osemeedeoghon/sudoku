import { DIFFICULTIES, type Difficulty } from '../../lib/sudoku';
import { selectIsEmpty, useSudokuActions, useSudokuState } from '../../state';
import { Button } from '../ui/Button';
import { SegmentedControl, type SegmentedOption } from '../ui/SegmentedControl';
import styles from './Controls.module.css';

const DIFFICULTY_OPTIONS: SegmentedOption<Difficulty>[] = DIFFICULTIES.map((d) => ({
  value: d,
  label: d[0].toUpperCase() + d.slice(1),
}));

/** Main action bar: difficulty, generate, solve, paste, clear. */
export function Controls() {
  const state = useSudokuState();
  const { setDifficulty, newPuzzle, solveBoard, clearBoard, openPaste } = useSudokuActions();
  const isEmpty = selectIsEmpty(state);

  return (
    <div className={styles.controls}>
      <div className={styles.row}>
        <SegmentedControl
          label="Difficulty for new puzzles"
          options={DIFFICULTY_OPTIONS}
          value={state.difficulty}
          onChange={setDifficulty}
        />
      </div>
      <div className={styles.row}>
        <Button variant="primary" onClick={() => newPuzzle()}>
          New puzzle
        </Button>
        <Button onClick={solveBoard} disabled={isEmpty}>
          Solve
        </Button>
        <Button onClick={openPaste}>Paste puzzle</Button>
        <Button variant="ghost" onClick={clearBoard} disabled={isEmpty}>
          Clear
        </Button>
      </div>
    </div>
  );
}
