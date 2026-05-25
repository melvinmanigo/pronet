import { createFeatureSelector, createSelector } from '@ngrx/store';

import { favoriteAdapter, FavoritesState } from './favorites.reducer';

export const selectFavoritesState =
  createFeatureSelector<FavoritesState>('favorites');

const { selectAll, selectEntities, selectIds, selectTotal } =
  favoriteAdapter.getSelectors();

export const selectAllFavorites = createSelector(selectFavoritesState, selectAll);
export const selectFavoriteEntities = createSelector(
  selectFavoritesState,
  selectEntities
);
export const selectFavoriteIds = createSelector(selectFavoritesState, selectIds);
export const selectFavoritesTotal = createSelector(
  selectFavoritesState,
  selectTotal
);
export const selectFavoritesLoading = createSelector(
  selectFavoritesState,
  (s) => s.loading
);
export const selectFavoritesLoaded = createSelector(
  selectFavoritesState,
  (s) => s.loaded
);
export const selectFavoritesError = createSelector(
  selectFavoritesState,
  (s) => s.error
);
export const selectFavoritePendingIds = createSelector(
  selectFavoritesState,
  (s) => s.pendingIds
);

export const selectIsFavorited = (id: string) =>
  createSelector(selectFavoriteEntities, (entities) => !!entities[id]);

export const selectIsFavoritePending = (id: string) =>
  createSelector(selectFavoritePendingIds, (ids) => ids.includes(id));
