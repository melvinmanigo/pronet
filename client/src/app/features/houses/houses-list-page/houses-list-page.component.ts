import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';

import {
  loadHouses,
  setPage,
  setSearchTerm,
} from '../../../store/houses/houses.actions';
import {
  selectFilteredCount,
  selectHousesError,
  selectHousesLoaded,
  selectHousesLoading,
  selectPage,
  selectPagedHouses,
  selectSearchTerm,
  selectTotalPages,
} from '../../../store/houses/houses.selectors';
import { selectFavoriteEntities } from '../../../store/favorites/favorites.selectors';
import {
  addFavorite,
  loadFavorites,
  removeFavorite,
} from '../../../store/favorites/favorites.actions';
import { HouseEntity } from '../../../store/houses/houses.reducer';
import { extractIdFromUrl } from '../../../core/models/house.model';
import { Dictionary } from '@ngrx/entity';
import { Favorite } from '../../../core/models/favorite.model';

@Component({
  selector: 'app-houses-list-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './houses-list-page.component.html',
  styleUrl: './houses-list-page.component.scss',
})
export class HousesListPageComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);

  readonly searchControl = new FormControl<string>('', { nonNullable: true });

  readonly houses$: Observable<HouseEntity[]> = this.store.select(selectPagedHouses);
  readonly loading$ = this.store.select(selectHousesLoading);
  readonly loaded$ = this.store.select(selectHousesLoaded);
  readonly error$ = this.store.select(selectHousesError);
  readonly searchTerm$ = this.store.select(selectSearchTerm);
  readonly count$ = this.store.select(selectFilteredCount);
  readonly page = toSignal(this.store.select(selectPage), { initialValue: 1 });
  readonly totalPages = toSignal(this.store.select(selectTotalPages), {
    initialValue: 1,
  });
  readonly favoriteEntities = toSignal(this.store.select(selectFavoriteEntities), {
    initialValue: {} as Dictionary<Favorite>,
  });

  ngOnInit(): void {
    this.store.dispatch(loadHouses());
    this.store.dispatch(loadFavorites());

    this.store
      .select(selectSearchTerm)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((term) => {
        if (term !== this.searchControl.value) {
          this.searchControl.setValue(term, { emitEvent: false });
        }
      });

    this.searchControl.valueChanges
      .pipe(
        debounceTime(150),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((term) => this.store.dispatch(setSearchTerm({ term })));
  }

  trackByHouse(_index: number, h: HouseEntity): string {
    return h.id;
  }

  prevPage(): void {
    const next = Math.max(1, this.page() - 1);
    this.store.dispatch(setPage({ page: next }));
  }

  nextPage(): void {
    const next = Math.min(this.totalPages(), this.page() + 1);
    this.store.dispatch(setPage({ page: next }));
  }

  isFavorite(houseId: string): boolean {
    return !!this.favoriteEntities()[houseId];
  }

  toggleFavorite(house: HouseEntity, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const id = extractIdFromUrl(house.url);
    if (this.isFavorite(id)) {
      this.store.dispatch(removeFavorite({ id }));
    } else {
      this.store.dispatch(
        addFavorite({
          favorite: {
            id,
            name: house.name || `House #${id}`,
            url: house.url,
          },
        })
      );
    }
  }
}
