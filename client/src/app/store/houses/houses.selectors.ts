import { createFeatureSelector, createSelector } from '@ngrx/store';

import { houseAdapter, HousesState } from './houses.reducer';

export const selectHousesState = createFeatureSelector<HousesState>('houses');

const { selectAll, selectEntities, selectTotal } = houseAdapter.getSelectors();

export const selectAllHouses = createSelector(selectHousesState, selectAll);
export const selectHouseEntities = createSelector(selectHousesState, selectEntities);
export const selectHousesLoading = createSelector(
  selectHousesState,
  (s) => s.loading
);
export const selectHousesLoaded = createSelector(
  selectHousesState,
  (s) => s.loaded
);
export const selectHousesError = createSelector(selectHousesState, (s) => s.error);
export const selectSearchTerm = createSelector(
  selectHousesState,
  (s) => s.searchTerm
);
export const selectPage = createSelector(selectHousesState, (s) => s.page);
export const selectPageSize = createSelector(
  selectHousesState,
  (s) => s.pageSize
);
export const selectTotalHouses = createSelector(selectHousesState, selectTotal);

export const selectFilteredHouses = createSelector(
  selectAllHouses,
  selectSearchTerm,
  (houses, term) => {
    if (!term) return houses;
    const t = term.toLowerCase();
    return houses.filter(
      (h) =>
        h.name?.toLowerCase().includes(t) ||
        h.region?.toLowerCase().includes(t) ||
        h.words?.toLowerCase().includes(t)
    );
  }
);

export const selectPagedHouses = createSelector(
  selectFilteredHouses,
  selectPage,
  selectPageSize,
  (houses, page, size) => {
    const start = (page - 1) * size;
    return houses.slice(start, start + size);
  }
);

export const selectFilteredCount = createSelector(
  selectFilteredHouses,
  (houses) => houses.length
);

export const selectTotalPages = createSelector(
  selectFilteredCount,
  selectPageSize,
  (total, size) => Math.max(1, Math.ceil(total / size))
);

export const selectHouseById = (id: string) =>
  createSelector(selectHouseEntities, (entities) => entities[id] || null);

export const selectDetailLoading = createSelector(
  selectHousesState,
  (s) => s.loadingDetail
);
export const selectDetailError = createSelector(
  selectHousesState,
  (s) => s.detailError
);
