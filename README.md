# Sudoku

Generate, play, and solve 9×9 Sudoku puzzles. Built with React 19, TypeScript, and Vite.

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # unit tests (Vitest)
npm run build   # type-check + production build
```

## Features

- **New puzzle**: random puzzles with exactly one solution, in Easy / Medium / Hard.
- **Solve**: a backtracking solver fills the empty cells (shown in green).
- **Paste puzzle**: accepts an 81-character string, pretty-printed grids, or CSV. Use `0` or `.` for blanks.
- **Clear**: empties the board.
- Mistakes are highlighted as you type. Clear messages explain unsolvable or invalid puzzles, puzzles with more than one solution, and pasted text that can't be read.
- Keyboard play (arrow keys, 1–9, Backspace) plus an on-screen number pad. Light and dark themes.

## Structure

```
src/
  lib/sudoku/          Pure logic, no React (easy to test and reuse)
    board.ts           board helpers, conflict detection
    solver.ts          backtracking solver, solution counting
    generator.ts       puzzle generator (unique solution)
    parse.ts           text → board parsing
  state/               Central store
    types.ts           state shape and action types
    reducer.ts         pure reducer: every state change
    actions.ts         action creators: call logic, dispatch results
    selectors.ts       derived data (conflicts, etc.)
    SudokuProvider.tsx / context.ts / hooks.ts
  components/
    Grid/              SudokuGrid, Cell
    Controls/          Controls, NumberPad, PasteDialog
    ui/                Button, SegmentedControl, StatusBanner, Dialog
```

### Adding a feature

1. Add any new data to `SudokuState` and a new action to `SudokuAction` in `state/types.ts`.
2. Handle the action in `state/reducer.ts`.
3. If it needs logic (randomness, solving, I/O), add an action creator in `state/actions.ts`.
4. In components, read state with `useSudokuState()` and call `useSudokuActions()`.
