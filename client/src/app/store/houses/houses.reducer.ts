import { createReducer, on } from '@ngrx/store';
import { EntityState, createEntityAdapter } from '@ngrx/entity';

import {
  House,
  extractIdFromUrl,
} from '../../core/models/house.model';
import * as HousesActions from './houses.actions';

export interface HouseEntity extends House {
  id: string;
}

export const houseAdapter = createEntityAdapter<HouseEntity>({
  selectId: (h) => h.id,
});

export interface HousesState extends EntityState<HouseEntity> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
  searchTerm: string;
  page: number;
  pageSize: number;
  loadingDetail: boolean;
  detailError: string | null;
}

export const initialState: HousesState = houseAdapter.getInitialState({
  loading: false,
  loaded: false,
  error: null,
  searchTerm: '',
  page: 1,
  pageSize: 12,
  loadingDetail: false,
  detailError: null,
});

function toEntity(h: House): HouseEntity {
  return { ...h, id: extractIdFromUrl(h.url) };
}

export const reducer = createReducer(
  initialState,
  on(HousesActions.loadHouses, (state) => ({ ...state, loading: true, error: null })),
  on(HousesActions.loadHousesSuccess, (state, { houses }) =>
    houseAdapter.upsertMany(houses.map(toEntity), {
      ...state,
      loading: false,
      loaded: true,
    })
  ),
  on(HousesActions.loadHousesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(HousesActions.loadHouseById, (state) => ({
    ...state,
    loadingDetail: true,
    detailError: null,
  })),
  on(HousesActions.loadHouseByIdSuccess, (state, { house }) =>
    houseAdapter.upsertOne(toEntity(house), { ...state, loadingDetail: false })
  ),
  on(HousesActions.loadHouseByIdFailure, (state, { error }) => ({
    ...state,
    loadingDetail: false,
    detailError: error,
  })),
  on(HousesActions.setSearchTerm, (state, { term }) => ({
    ...state,
    searchTerm: term,
    page: 1,
  })),
  on(HousesActions.setPage, (state, { page }) => ({ ...state, page }))
);
