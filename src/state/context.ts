import { createContext } from 'react';
import type { SudokuActions } from './actions';
import type { SudokuState } from './types';

/**
 * State and actions live in separate contexts: components that only trigger
 * actions never re-render because of the actions object, which is stable for
 * the app's lifetime.
 */
export const StateContext = createContext<SudokuState | null>(null);
export const ActionsContext = createContext<SudokuActions | null>(null);
