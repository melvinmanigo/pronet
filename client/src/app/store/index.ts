import { ActionReducerMap } from '@ngrx/store';

import * as fromAuth from './auth/auth.reducer';
import * as fromHouses from './houses/houses.reducer';
import * as fromFavorites from './favorites/favorites.reducer';

export interface AppState {
  auth: fromAuth.AuthState;
  houses: fromHouses.HousesState;
  favorites: fromFavorites.FavoritesState;
}

export const reducers: ActionReducerMap<AppState> = {
  auth: fromAuth.reducer,
  houses: fromHouses.reducer,
  favorites: fromFavorites.reducer,
};
