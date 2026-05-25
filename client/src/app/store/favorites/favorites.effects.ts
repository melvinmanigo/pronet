import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, map, mergeMap, of, switchMap } from 'rxjs';

import { FavoritesService } from '../../core/services/favorites.service';
import * as FavoritesActions from './favorites.actions';
import * as AuthActions from '../auth/auth.actions';

function extractError(err: HttpErrorResponse, fallback: string): string {
  return err?.error?.error?.message || err?.message || fallback;
}

@Injectable()
export class FavoritesEffects {
  private readonly actions$ = inject(Actions);
  private readonly favoritesService = inject(FavoritesService);

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FavoritesActions.loadFavorites),
      switchMap(() =>
        this.favoritesService.list().pipe(
          map((res) =>
            FavoritesActions.loadFavoritesSuccess({ favorites: res.favorites })
          ),
          catchError((err: HttpErrorResponse) =>
            of(
              FavoritesActions.loadFavoritesFailure({
                error: extractError(err, 'Unable to load favorites.'),
              })
            )
          )
        )
      )
    )
  );

  add$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FavoritesActions.addFavorite),
      mergeMap(({ favorite }) =>
        this.favoritesService.add(favorite).pipe(
          map((res) => FavoritesActions.addFavoriteSuccess({ favorite: res.favorite })),
          catchError((err: HttpErrorResponse) =>
            of(
              FavoritesActions.addFavoriteFailure({
                error: extractError(err, 'Unable to add favorite.'),
              })
            )
          )
        )
      )
    )
  );

  remove$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FavoritesActions.removeFavorite),
      mergeMap(({ id }) =>
        this.favoritesService.remove(id).pipe(
          map(() => FavoritesActions.removeFavoriteSuccess({ id })),
          catchError((err: HttpErrorResponse) =>
            of(
              FavoritesActions.removeFavoriteFailure({
                error: extractError(err, 'Unable to remove favorite.'),
              })
            )
          )
        )
      )
    )
  );

  clearOnLogout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      map(() => FavoritesActions.clearFavorites())
    )
  );
}
