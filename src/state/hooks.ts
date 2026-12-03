import { use } from 'react';
import type { SudokuActions } from './actions';
import { ActionsContext, StateContext } from './context';
import type { SudokuState } from './types';

export function useSudokuState(): SudokuState {
  const ctx = use(StateContext);
  if (!ctx) throw new Error('useSudokuState must be used inside <SudokuProvider>');
  return ctx;
}

export function useSudokuActions(): SudokuActions {
  const ctx = use(ActionsContext);
  if (!ctx) throw new Error('useSudokuActions must be used inside <SudokuProvider>');
  return ctx;
}
