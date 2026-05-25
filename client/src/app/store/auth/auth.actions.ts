import { createAction, props } from '@ngrx/store';

import { AuthUser } from '../../core/models/auth.model';

export const login = createAction(
  '[Auth] Login',
  props<{ email: string; password: string; redirect?: string }>()
);
export const loginSuccess = createAction(
  '[Auth] Login Success',
  props<{ user: AuthUser; token: string; redirect?: string }>()
);
export const loginFailure = createAction(
  '[Auth] Login Failure',
  props<{ error: string }>()
);

export const register = createAction(
  '[Auth] Register',
  props<{ name: string; email: string; password: string }>()
);
export const registerSuccess = createAction(
  '[Auth] Register Success',
  props<{ user: AuthUser; token: string }>()
);
export const registerFailure = createAction(
  '[Auth] Register Failure',
  props<{ error: string; field?: 'email' | 'password' | 'name' | 'form' }>()
);

export const logout = createAction('[Auth] Logout');

export const restoreSession = createAction('[Auth] Restore Session');
export const sessionRestored = createAction(
  '[Auth] Session Restored',
  props<{ user: AuthUser | null; token: string | null }>()
);

export const clearError = createAction('[Auth] Clear Error');
