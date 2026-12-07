import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StoreFooter } from './shared/layout/store-footer';
import { StoreHeader } from './shared/layout/store-header';
import { SessionNoticeBanner } from './core/session/session-notice-banner';

@Component({
  imports: [RouterOutlet, StoreHeader, StoreFooter, SessionNoticeBanner],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
