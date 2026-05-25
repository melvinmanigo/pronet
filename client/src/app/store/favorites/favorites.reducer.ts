import { createReducer, on } from '@ngrx/store';
import { EntityState, createEntityAdapter } from '@ngrx/entity';

import { Favorite } from '../../core/models/favorite.model';
import * as FavoritesActions from './favorites.actions';

export const favoriteAdapter = createEntityAdapter<Favorite>({
  selectId: (f) => f.id,
  sortComparer: (a, b) => (b.addedAt || '').localeCompare(a.addedAt || ''),
});

export interface FavoritesState extends EntityState<Favorite> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
  pendingIds: string[];
}

export const initialState: FavoritesState = favoriteAdapter.getInitialState({
  loading: false,
  loaded: false,
  error: null,
  pendingIds: [],
});

export const reducer = createReducer(
  initialState,
  on(FavoritesActions.loadFavorites, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(FavoritesActions.loadFavoritesSuccess, (state, { favorites }) =>
    favoriteAdapter.setAll(favorites, { ...state, loading: false, loaded: true })
  ),
  on(FavoritesActions.loadFavoritesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(FavoritesActions.addFavorite, (state, { favorite }) => ({
    ...state,
    pendingIds: [...state.pendingIds, favorite.id],
  })),
  on(FavoritesActions.addFavoriteSuccess, (state, { favorite }) =>
    favoriteAdapter.upsertOne(favorite, {
      ...state,
      pendingIds: state.pendingIds.filter((id) => id !== favorite.id),
    })
  ),
  on(FavoritesActions.addFavoriteFailure, (state, { error }) => ({
    ...state,
    error,
    pendingIds: [],
  })),

  on(FavoritesActions.removeFavorite, (state, { id }) => ({
    ...state,
    pendingIds: [...state.pendingIds, id],
  })),
  on(FavoritesActions.removeFavoriteSuccess, (state, { id }) =>
    favoriteAdapter.removeOne(id, {
      ...state,
      pendingIds: state.pendingIds.filter((pid) => pid !== id),
    })
  ),
  on(FavoritesActions.removeFavoriteFailure, (state, { error }) => ({
    ...state,
    error,
    pendingIds: [],
  })),

  on(FavoritesActions.clearFavorites, () => ({ ...initialState }))
);
