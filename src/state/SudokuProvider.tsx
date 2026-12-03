import { useReducer, useState, type ReactNode } from 'react';
import { createActions } from './actions';
import { ActionsContext, StateContext } from './context';
import { initialState, sudokuReducer } from './reducer';
import type { SudokuState } from './types';

export function SudokuProvider({ children, initial = initialState }: { children: ReactNode; initial?: SudokuState }) {
  const [state, dispatch] = useReducer(sudokuReducer, initial);

  // Created once. Action creators read the latest state from `latest`, which
  // is advanced by running the (pure) reducer on every dispatch, so chained
  // actions such as load-then-solve see each other's updates immediately
  // instead of waiting for the next render.
  const [actions] = useState(() => {
    const latest = { state: initial };
    return createActions(
      (action) => {
        latest.state = sudokuReducer(latest.state, action);
        dispatch(action);
      },
      () => latest.state,
    );
  });

  return (
    <ActionsContext value={actions}>
      <StateContext value={state}>{children}</StateContext>
    </ActionsContext>
  );
}
