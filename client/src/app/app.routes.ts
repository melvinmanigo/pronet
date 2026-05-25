import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'houses' },
  {
    path: 'houses',
    loadComponent: () =>
      import('./features/houses/houses-list-page/houses-list-page.component').then(
        (m) => m.HousesListPageComponent
      ),
    title: 'Houses · Aurora',
  },
  {
    path: 'houses/:id',
    loadComponent: () =>
      import(
        './features/houses/house-detail-page/house-detail-page.component'
      ).then((m) => m.HouseDetailPageComponent),
    title: 'House details · Aurora',
  },
  {
    path: 'favorites',
    canActivate: [authGuard],
    loadComponent: () =>
      import(
        './features/favorites/favorites-page/favorites-page.component'
      ).then((m) => m.FavoritesPageComponent),
    title: 'Favorites · Aurora',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login-page/login-page.component').then(
        (m) => m.LoginPageComponent
      ),
    title: 'Sign in · Aurora',
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register-page/register-page.component').then(
        (m) => m.RegisterPageComponent
      ),
    title: 'Create account · Aurora',
  },
  { path: '**', redirectTo: 'houses' },
];
