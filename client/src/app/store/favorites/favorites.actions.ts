import { createAction, props } from '@ngrx/store';

import { Favorite } from '../../core/models/favorite.model';

export const loadFavorites = createAction('[Favorites] Load');
export const loadFavoritesSuccess = createAction(
  '[Favorites] Load Success',
  props<{ favorites: Favorite[] }>()
);
export const loadFavoritesFailure = createAction(
  '[Favorites] Load Failure',
  props<{ error: string }>()
);

export const addFavorite = createAction(
  '[Favorites] Add',
  props<{ favorite: Favorite }>()
);
export const addFavoriteSuccess = createAction(
  '[Favorites] Add Success',
  props<{ favorite: Favorite }>()
);
export const addFavoriteFailure = createAction(
  '[Favorites] Add Failure',
  props<{ error: string }>()
);

export const removeFavorite = createAction(
  '[Favorites] Remove',
  props<{ id: string }>()
);
export const removeFavoriteSuccess = createAction(
  '[Favorites] Remove Success',
  props<{ id: string }>()
);
export const removeFavoriteFailure = createAction(
  '[Favorites] Remove Failure',
  props<{ error: string }>()
);

export const clearFavorites = createAction('[Favorites] Clear');
