import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import type { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('redirects guests to login and preserves their destination', () => {
    const result = TestBed.runInInjectionContext(() => authGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/checkout?retomar=1' } as RouterStateSnapshot,
    ));
    const serialized = TestBed.inject(Router).serializeUrl(result as UrlTree);
    const tree = TestBed.inject(Router).parseUrl(serialized);
    expect(tree.root.children['primary'].segments.map((segment) => segment.path)).toEqual(['login']);
    expect(tree.queryParams['returnUrl']).toBe('/checkout?retomar=1');
  });
});
