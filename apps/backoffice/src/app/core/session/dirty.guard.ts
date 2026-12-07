import { CanDeactivateFn } from '@angular/router';

export interface DirtyPage { hasUnsavedChanges(): boolean }
export const dirtyGuard: CanDeactivateFn<DirtyPage> = (component) =>
  !component.hasUnsavedChanges() || window.confirm('Hay cambios sin guardar. ¿Quieres salir de todas formas?');
