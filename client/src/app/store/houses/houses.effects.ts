import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { HttpErrorResponse } from '@angular/common/http';
import {
  catchError,
  concatMap,
  defaultIfEmpty,
  EMPTY,
  expand,
  map,
  of,
  reduce,
  switchMap,
} from 'rxjs';

import { HousesService } from '../../core/services/houses.service';
import * as HousesActions from './houses.actions';
import { House } from '../../core/models/house.model';

const PAGE_SIZE = 50;
const MAX_PAGES = 10; // safeguard — Ice & Fire has ~444 houses total (≈9 pages)

@Injectable()
export class HousesEffects {
  private readonly actions$ = inject(Actions);
  private readonly housesService = inject(HousesService);

  loadHouses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HousesActions.loadHouses),
      switchMap(() =>
        this.fetchAllPages().pipe(
          map((houses) => HousesActions.loadHousesSuccess({ houses })),
          catchError((err: HttpErrorResponse) =>
            of(
              HousesActions.loadHousesFailure({
                error: err?.message || 'Unable to load houses.',
              })
            )
          )
        )
      )
    )
  );

  loadHouseById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HousesActions.loadHouseById),
      concatMap(({ id }) =>
        this.housesService.getById(id).pipe(
          map((house) => HousesActions.loadHouseByIdSuccess({ house })),
          catchError((err: HttpErrorResponse) =>
            of(
              HousesActions.loadHouseByIdFailure({
                error: err?.message || 'Unable to load house.',
              })
            )
          )
        )
      )
    )
  );

  private fetchAllPages() {
    return this.housesService.list(1, PAGE_SIZE).pipe(
      expand((houses, index) => {
        const currentPage = index + 1;
        if (houses.length < PAGE_SIZE || currentPage >= MAX_PAGES) {
          return EMPTY;
        }
        return this.housesService.list(currentPage + 1, PAGE_SIZE);
      }),
      reduce((acc: House[], page: House[]) => acc.concat(page), [] as House[]),
      defaultIfEmpty([] as House[])
    );
  }
}
