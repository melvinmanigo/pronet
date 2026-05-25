import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subscription, of, switchMap } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

import {
  loadFavorites,
  addFavorite,
  removeFavorite,
} from '../../../store/favorites/favorites.actions';
import { loadHouseById } from '../../../store/houses/houses.actions';
import {
  selectDetailError,
  selectDetailLoading,
  selectHouseById,
} from '../../../store/houses/houses.selectors';
import { HouseEntity } from '../../../store/houses/houses.reducer';
import { selectIsFavorited } from '../../../store/favorites/favorites.selectors';

@Component({
  selector: 'app-house-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './house-detail-page.component.html',
  styleUrl: './house-detail-page.component.scss',
})
export class HouseDetailPageComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(Store);
  private readonly subs = new Subscription();

  readonly loading$ = this.store.select(selectDetailLoading);
  readonly error$ = this.store.select(selectDetailError);

  house$!: Observable<HouseEntity | null>;
  isFavorite$!: Observable<boolean>;
  id = '';

  ngOnInit(): void {
    this.subs.add(
      this.route.paramMap
        .pipe(
          map((p) => p.get('id') || ''),
          distinctUntilChanged()
        )
        .subscribe((id) => {
          this.id = id;
          if (id) {
            this.store.dispatch(loadHouseById({ id }));
            this.store.dispatch(loadFavorites());
          }
        })
    );

    this.house$ = this.route.paramMap.pipe(
      map((p) => p.get('id') || ''),
      switchMap((id) =>
        id ? this.store.select(selectHouseById(id)) : of(null)
      )
    );

    this.isFavorite$ = this.route.paramMap.pipe(
      map((p) => p.get('id') || ''),
      switchMap((id) =>
        id ? this.store.select(selectIsFavorited(id)) : of(false)
      )
    );
  }

  toggleFavorite(house: HouseEntity, isFavorite: boolean): void {
    if (isFavorite) {
      this.store.dispatch(removeFavorite({ id: house.id }));
    } else {
      this.store.dispatch(
        addFavorite({
          favorite: {
            id: house.id,
            name: house.name || `House #${house.id}`,
            url: house.url,
          },
        })
      );
    }
  }

  hasItems(arr: string[] | undefined | null): boolean {
    if (!arr) return false;
    return arr.some((s) => !!s);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
