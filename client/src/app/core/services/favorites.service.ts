import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Favorite } from '../models/favorite.model';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.authApiUrl}/favorites`;

  list(): Observable<{ favorites: Favorite[] }> {
    return this.http.get<{ favorites: Favorite[] }>(this.base);
  }

  add(fav: Favorite): Observable<{ favorite: Favorite }> {
    return this.http.post<{ favorite: Favorite }>(this.base, fav);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${encodeURIComponent(id)}`);
  }
}
