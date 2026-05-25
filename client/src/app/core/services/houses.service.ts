import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { House } from '../models/house.model';

@Injectable({ providedIn: 'root' })
export class HousesService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.iceAndFireApiUrl;

  list(page: number, pageSize: number = 50): Observable<House[]> {
    const params = new HttpParams()
      .set('page', String(page))
      .set('pageSize', String(pageSize));
    return this.http.get<House[]>(`${this.base}/houses`, { params });
  }

  getById(id: string): Observable<House> {
    return this.http.get<House>(`${this.base}/houses/${id}`);
  }
}
