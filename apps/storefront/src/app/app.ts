import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StoreFooter } from './shared/layout/store-footer';
import { StoreHeader } from './shared/layout/store-header';

@Component({
  imports: [RouterOutlet, StoreHeader, StoreFooter],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
