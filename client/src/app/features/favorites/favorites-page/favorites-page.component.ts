import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';

import { Favorite } from '../../../core/models/favorite.model';
import {
  loadFavorites,
  removeFavorite,
} from '../../../store/favorites/favorites.actions';
import {
  selectAllFavorites,
  selectFavoritePendingIds,
  selectFavoritesError,
  selectFavoritesLoaded,
  selectFavoritesLoading,
} from '../../../store/favorites/favorites.selectors';

@Component({
  selector: 'app-favorites-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './favorites-page.component.html',
  styleUrl: './favorites-page.component.scss',
})
export class FavoritesPageComponent implements OnInit {
  private readonly store = inject(Store);

  readonly favorites$ = this.store.select(selectAllFavorites);
  readonly loading$ = this.store.select(selectFavoritesLoading);
  readonly loaded$ = this.store.select(selectFavoritesLoaded);
  readonly error$ = this.store.select(selectFavoritesError);
  readonly pending$ = this.store.select(selectFavoritePendingIds);

  ngOnInit(): void {
    this.store.dispatch(loadFavorites());
  }

  trackById(_index: number, fav: Favorite): string {
    return fav.id;
  }

  remove(id: string): void {
    this.store.dispatch(removeFavorite({ id }));
  }

  isPending(id: string, pendingIds: string[] | null): boolean {
    return !!pendingIds && pendingIds.includes(id);
  }
}
