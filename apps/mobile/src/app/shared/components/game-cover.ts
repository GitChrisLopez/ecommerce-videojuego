import { Component, Input, signal } from '@angular/core';

@Component({
  selector: 'mobile-game-cover',
  template: `
    @if (useSource()) {
      <img class="cover-image" [class.detail-cover-image]="variant === 'detail'" [class.thumbnail-cover-image]="variant === 'thumbnail'" [src]="source" alt="" [attr.loading]="variant === 'detail' ? 'eager' : 'lazy'" (error)="failedSource.set(source)" />
    } @else {
      <div class="cover-art" [class.detail-cover-art]="variant === 'detail'" [class.thumbnail-cover-art]="variant === 'thumbnail'" [attr.data-theme]="theme()" aria-hidden="true">
        <span class="cover-initial">{{ initial() }}</span>
        <span class="cover-genre">{{ genre || 'Juego digital' }}</span>
      </div>
    }
  `,
  styles: [`
    :host { display: block; width: 100%; height: 100%; min-height: 6.7rem; overflow: hidden; border-radius: .58rem; container-type: inline-size; }
    :host(.detail-cover) { height: auto; min-height: 0; border-radius: 1rem; }
    :host(.thumbnail-cover) { height: auto; min-height: 0; border-radius: .38rem; }
    .cover-image { display: block; width: 100%; height: 100%; min-height: inherit; object-fit: cover; }
    .detail-cover-image { height: auto; min-height: 0; aspect-ratio: 16 / 10; border-radius: 1rem; }
    .thumbnail-cover-image { height: auto; min-height: 0; aspect-ratio: 4 / 3; border-radius: .38rem; }
    .cover-art { --cover-tone: #334155; position: relative; isolation: isolate; display: flex; width: 100%; height: 100%; min-height: inherit; flex-direction: column; justify-content: end; gap: .28rem; overflow: hidden; padding: .7rem; background: var(--cover-tone); color: #fff; }
    .cover-art::before { position: absolute; z-index: -1; top: -48%; right: -36%; width: 94%; aspect-ratio: 1; border: 1px solid rgb(255 255 255 / 20%); border-radius: 50%; content: ''; }
    .cover-art::after { position: absolute; z-index: -1; top: 18%; right: 16%; width: 1.1rem; aspect-ratio: 1; border: 1px solid rgb(255 255 255 / 32%); transform: rotate(45deg); content: ''; }
    .cover-art[data-theme="aventura"] { --cover-tone: #28534b; }
    .cover-art[data-theme="acción"] { --cover-tone: #6b3537; }
    .cover-art[data-theme="rpg"] { --cover-tone: #493d63; }
    .cover-art[data-theme="carreras"] { --cover-tone: #254d68; }
    .cover-art[data-theme="deportes"] { --cover-tone: #31543f; }
    .cover-art[data-theme="estrategia"] { --cover-tone: #63522e; }
    .cover-art[data-theme="indie"] { --cover-tone: #62435b; }
    .cover-art[data-theme="puzles"] { --cover-tone: #3c5265; }
    .cover-art[data-theme="terror"] { --cover-tone: #373844; }
    .cover-art[data-theme="simulación"] { --cover-tone: #31515c; }
    .cover-art[data-theme="plataformas"] { --cover-tone: #414b72; }
    .cover-initial { position: absolute; top: .38rem; right: .68rem; color: rgb(255 255 255 / 25%); font-size: 3rem; font-weight: 800; letter-spacing: -.07em; line-height: 1; }
    .cover-genre { overflow: hidden; color: #fff; font-size: .58rem; font-weight: 750; letter-spacing: .06em; text-overflow: ellipsis; text-transform: uppercase; white-space: nowrap; }
    .detail-cover-art { height: auto; min-height: 0; aspect-ratio: 16 / 10; gap: .45rem; padding: clamp(1rem, 4vw, 2rem); border-radius: 1rem; }
    .detail-cover-art::before { top: -58%; right: -16%; width: 64%; }
    .detail-cover-art::after { top: 24%; right: 21%; width: 2rem; }
    .detail-cover-art .cover-initial { top: .55rem; right: 1.35rem; font-size: clamp(6rem, 25vw, 12rem); }
    .detail-cover-art .cover-genre { font-size: .8rem; }
    .thumbnail-cover-art { height: auto; min-height: 0; aspect-ratio: 4 / 3; gap: .2rem; padding: .35rem; border-radius: .38rem; }
    .thumbnail-cover-art::before { top: -48%; right: -36%; width: 94%; }
    .thumbnail-cover-art::after { top: 18%; right: 16%; width: .55rem; }
    .thumbnail-cover-art .cover-initial { top: .15rem; right: .3rem; font-size: 1.35rem; }
    .thumbnail-cover-art .cover-genre { font-size: .36rem; }
    @container (max-width: 130px) {
      .cover-art { padding: .55rem; }
      .cover-initial { font-size: 2.45rem; }
      .cover-genre { font-size: .52rem; }
    }
  `],
})
export class GameCover {
  @Input({ required: true }) title = '';
  @Input() source = '';
  @Input() genre = '';
  @Input() variant: 'card' | 'detail' | 'thumbnail' = 'card';
  protected readonly failedSource = signal('');

  protected useSource(): boolean {
    return Boolean(this.source && !this.source.toLocaleLowerCase().includes('placehold.co') && this.failedSource() !== this.source);
  }

  protected initial(): string {
    const particles = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y']);
    return this.title.trim().split(/\s+/)
      .filter((word) => word && !particles.has(word.toLocaleLowerCase('es-MX')))
      .slice(0, 2)
      .map((word) => word.charAt(0).toLocaleUpperCase('es-MX'))
      .join('');
  }

  protected theme(): string {
    return this.genre.trim().toLocaleLowerCase('es-MX');
  }
}
