import { Component, inject } from '@angular/core';
import { SessionNotice } from './session-notice';

@Component({
  selector: 'mobile-session-notice',
  template: `
    @if (notice.message(); as message) {
      <div class="notice" role="alert">
        <span>{{ message }}</span>
        <button type="button" (click)="notice.dismiss()">Cerrar</button>
      </div>
    }
  `,
  styles: [`
    :host { display: block; }
    .notice { width: min(100% - 2rem, 76rem); margin: .75rem auto 0; padding: .8rem 1rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; border: 1px solid #f0d28b; border-radius: .75rem; background: #fff8e5; color: #664b0a; font-size: .9rem; }
    button { padding: .3rem .45rem; border: 1px solid currentColor; border-radius: .45rem; background: transparent; color: inherit; font-size: .75rem; font-weight: 700; cursor: pointer; }
  `],
})
export class SessionNoticeBanner {
  protected readonly notice = inject(SessionNotice);
}
