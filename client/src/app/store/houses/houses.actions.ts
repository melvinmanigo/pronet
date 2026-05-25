import { createAction, props } from '@ngrx/store';

import { House } from '../../core/models/house.model';

export const loadHouses = createAction('[Houses] Load');
export const loadHousesSuccess = createAction(
  '[Houses] Load Success',
  props<{ houses: House[] }>()
);
export const loadHousesFailure = createAction(
  '[Houses] Load Failure',
  props<{ error: string }>()
);

export const loadHouseById = createAction(
  '[Houses] Load By Id',
  props<{ id: string }>()
);
export const loadHouseByIdSuccess = createAction(
  '[Houses] Load By Id Success',
  props<{ house: House }>()
);
export const loadHouseByIdFailure = createAction(
  '[Houses] Load By Id Failure',
  props<{ error: string }>()
);

export const setSearchTerm = createAction(
  '[Houses] Set Search Term',
  props<{ term: string }>()
);

export const setPage = createAction(
  '[Houses] Set Page',
  props<{ page: number }>()
);
