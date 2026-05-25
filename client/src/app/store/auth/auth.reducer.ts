import { createReducer, on } from '@ngrx/store';

import { AuthUser } from '../../core/models/auth.model';
import * as AuthActions from './auth.actions';

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  errorField: 'email' | 'password' | 'name' | 'form' | null;
}

export const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  errorField: null,
};

export const reducer = createReducer(
  initialState,
  on(AuthActions.login, AuthActions.register, (state) => ({
    ...state,
    loading: true,
    error: null,
    errorField: null,
  })),
  on(
    AuthActions.loginSuccess,
    AuthActions.registerSuccess,
    (state, { user, token }) => ({
      ...state,
      user,
      token,
      loading: false,
      error: null,
      errorField: null,
    })
  ),
  on(AuthActions.loginFailure, (state, { error }): AuthState => ({
    ...state,
    loading: false,
    error,
    errorField: 'form',
  })),
  on(AuthActions.registerFailure, (state, { error, field }): AuthState => ({
    ...state,
    loading: false,
    error,
    errorField: field ?? 'form',
  })),
  on(AuthActions.logout, () => ({ ...initialState })),
  on(AuthActions.sessionRestored, (state, { user, token }) => ({
    ...state,
    user,
    token,
  })),
  on(AuthActions.clearError, (state) => ({ ...state, error: null, errorField: null }))
);
