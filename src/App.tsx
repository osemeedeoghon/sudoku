import { Controls } from './components/Controls/Controls';
import { NumberPad } from './components/Controls/NumberPad';
import { PasteDialog } from './components/Controls/PasteDialog';
import { SudokuGrid } from './components/Grid/SudokuGrid';
import { StatusBanner } from './components/ui/StatusBanner';
import { SudokuProvider, useSudokuActions, useSudokuState } from './state';
import styles from './App.module.css';

function StatusArea() {
  const { status } = useSudokuState();
  const { dismissStatus } = useSudokuActions();
  return (
    <div className={styles.status}>
      {status && (
        <StatusBanner key={status.text} tone={status.tone} onDismiss={dismissStatus}>
          {status.text}
        </StatusBanner>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SudokuProvider>
      <main className={styles.app}>
        <header className={styles.header}>
          <h1 className={styles.title}>Sudoku</h1>
          <p className={styles.subtitle}>Generate a puzzle, type your own, or paste one in to solve.</p>
        </header>
        <Controls />
        <SudokuGrid />
        <StatusArea />
        <NumberPad />
        <PasteDialog />
      </main>
    </SudokuProvider>
  );
}
