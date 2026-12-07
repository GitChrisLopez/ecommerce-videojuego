import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SessionNoticeBanner } from './core/session/session-notice-banner';
import { SessionActions } from './core/session/session-actions';
import { SessionStore } from './core/session/session-store';

@Component({
  selector: 'mobile-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SessionNoticeBanner],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly session = inject(SessionStore);
  private readonly sessionActions = inject(SessionActions);

  protected logout(): void {
    this.sessionActions.logout();
  }
}
