import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, map, of, switchMap, tap } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import * as AuthActions from './auth.actions';

function extractError(err: HttpErrorResponse): { message: string; code?: string } {
  const apiMessage = err?.error?.error?.message;
  const code = err?.error?.error?.code;
  if (apiMessage) return { message: apiMessage, code };
  return { message: 'Something went wrong. Please try again.', code };
}

function fieldForRegisterError(code?: string): 'email' | 'password' | 'name' | 'form' {
  switch (code) {
    case 'EMAIL_TAKEN':
    case 'INVALID_EMAIL':
      return 'email';
    case 'WEAK_PASSWORD':
      return 'password';
    case 'INVALID_NAME':
      return 'name';
    default:
      return 'form';
  }
}

@Injectable()
export class AuthEffects {
  private readonly actions$ = inject(Actions);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap(({ email, password, redirect }) =>
        this.auth.login({ email, password }).pipe(
          map((res) =>
            AuthActions.loginSuccess({ user: res.user, token: res.token, redirect })
          ),
          catchError((err: HttpErrorResponse) =>
            of(AuthActions.loginFailure({ error: extractError(err).message }))
          )
        )
      )
    )
  );

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      switchMap(({ email, password, name }) =>
        this.auth.register({ email, password, name }).pipe(
          map((res) => AuthActions.registerSuccess({ user: res.user, token: res.token })),
          catchError((err: HttpErrorResponse) => {
            const { message, code } = extractError(err);
            return of(
              AuthActions.registerFailure({
                error: message,
                field: fieldForRegisterError(code),
              })
            );
          })
        )
      )
    )
  );

  persistSession$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess, AuthActions.registerSuccess),
        tap(({ user, token }) => this.auth.saveSession(token, user))
      ),
    { dispatch: false }
  );

  redirectAfterAuth$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess, AuthActions.registerSuccess),
        tap((action) => {
          const target =
            action.type === AuthActions.loginSuccess.type && action.redirect
              ? action.redirect
              : '/houses';
          this.router.navigateByUrl(target);
        })
      ),
    { dispatch: false }
  );

  logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        tap(() => {
          this.auth.clearSession();
          this.router.navigateByUrl('/login');
        })
      ),
    { dispatch: false }
  );

  restore$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.restoreSession),
      map(() =>
        AuthActions.sessionRestored({
          user: this.auth.getUser(),
          token: this.auth.getToken(),
        })
      )
    )
  );
}
