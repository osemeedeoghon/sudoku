import { useId, useState } from 'react';
import { useSudokuActions, useSudokuState } from '../../state';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import styles from './PasteDialog.module.css';

const EXAMPLE = `5 3 . | . 7 . | . . .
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

/** Lets the user paste a puzzle as text, then load it (and optionally solve it). */
export function PasteDialog() {
  const { isPasteOpen } = useSudokuState();
  const { closePaste, loadFromText } = useSudokuActions();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  const submit = (solveAfter: boolean) => {
    const err = loadFromText(text, { solveAfter });
    setError(err);
    if (!err) setText('');
  };

  const close = () => {
    setError(null);
    closePaste();
  };

  return (
    <Dialog
      open={isPasteOpen}
      title="Paste a puzzle"
      onClose={close}
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button onClick={() => submit(false)}>Load</Button>
          <Button variant="primary" onClick={() => submit(true)}>
            Load &amp; solve
          </Button>
        </>
      }
    >
      <p className={styles.hint}>
        Use digits <strong>1–9</strong> for clues and <strong>0</strong> or <strong>.</strong> for blanks. Spaces,
        line breaks, commas, and grid lines like <code>|</code> or <code>---</code> are ignored.
      </p>
      <textarea
        className={styles.textarea}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (error) setError(null);
        }}
        placeholder={'53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79'}
        rows={10}
        spellCheck={false}
        aria-label="Puzzle text"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
      <button type="button" className={styles.example} onClick={() => setText(EXAMPLE)}>
        Fill in an example puzzle
      </button>
    </Dialog>
  );
}
