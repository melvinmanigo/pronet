import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';

import { restoreSession, logout } from './store/auth/auth.actions';
import {
  selectIsAuthenticated,
  selectUser,
} from './store/auth/auth.selectors';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly isAuthenticated$ = this.store.select(selectIsAuthenticated);
  readonly user$ = this.store.select(selectUser);

  navOpen = false;

  ngOnInit(): void {
    this.store.dispatch(restoreSession());
    this.router.events.subscribe(() => (this.navOpen = false));
  }

  toggleNav(): void {
    this.navOpen = !this.navOpen;
  }

  logout(): void {
    this.store.dispatch(logout());
  }
}
