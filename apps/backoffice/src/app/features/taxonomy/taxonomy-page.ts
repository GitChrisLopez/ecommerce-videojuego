import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TaxonomyApi } from './taxonomy-api';
import type { TaxonomyItem } from '../../core/api/models';
import { ServiceError } from '../../core/api/api-client.service';
import type { DirtyPage } from '../../core/session/dirty.guard';

@Component({ standalone: true, imports: [ReactiveFormsModule], template: `
  <section class="page-heading"><div><h1>{{ title }}</h1><p>{{ description }}</p></div></section>
  @if (state === 'loading') { <div class="load-state"><span class="spinner"></span><p>Cargando {{ plural }}…</p></div> }
  @else if (state === 'error') { <div class="notice notice-error" role="alert">No se pudo cargar {{ plural }}. {{ error }} <button class="button button-quiet button-small" (click)="load()">Volver a cargar</button></div> }
  @else {
    <section class="panel taxonomy-editor"><div class="panel-head"><h2>{{ editingId ? 'Editar ' + singular : 'Agregar ' + singular }}</h2>@if (editingId) { <button class="button button-quiet button-small" type="button" (click)="cancelEdit()">Cancelar edición</button> }</div>
      <div class="panel-body"><form class="inline-form" [formGroup]="form" (ngSubmit)="save()" novalidate><div class="field"><label for="taxonomy-name">Nombre {{ singular }}</label><input id="taxonomy-name" formControlName="nombre" maxlength="80" placeholder="Escribe un nombre" aria-describedby="name-error">@if (form.controls.nombre.touched && form.controls.nombre.hasError('required')) {<span id="name-error" class="field-error">El nombre es obligatorio.</span>} @else if (form.controls.nombre.touched && form.controls.nombre.hasError('minlength')) {<span id="name-error" class="field-error">Escribe al menos 2 caracteres.</span>}</div><button class="button button-primary" type="submit" [disabled]="saving">{{ saving ? 'Guardando…' : editingId ? 'Guardar' : 'Agregar' }}</button></form>
        @if (notice) { <p class="notice" [class.notice-error]="noticeIsError" [class.notice-success]="!noticeIsError" role="status">{{ notice }}</p> }
      </div>
    </section>
    <div class="section-heading"><h2>{{ plural }} del catálogo</h2><span class="help-text">{{ items.length }} en total</span></div>
    @if (items.length) { <div class="table-wrap"><table><thead><tr><th>Nombre</th><th>Identificador</th><th>Acciones</th></tr></thead><tbody>@for (item of items; track item.id) { <tr><td class="table-primary">{{ item.nombre }}</td><td class="number">{{ item.id }}</td><td><div class="table-actions"><button class="button button-secondary button-small" (click)="edit(item)">Editar</button><button class="button button-danger button-small" (click)="remove(item)">Eliminar</button></div></td></tr> }</tbody></table></div> }
    @else { <div class="empty-state"><h2>No hay {{ plural }} todavía</h2><p>Agrega la primera para organizar el catálogo.</p></div> }
  }
`, styles: [`.taxonomy-editor{margin-bottom:20px}.taxonomy-editor .panel-body{max-width:700px}.notice{margin:12px 0 0}.table-wrap{margin-top:4px}@media(max-width:620px){.inline-form{align-items:stretch}}`] })
export class TaxonomyPage implements OnInit, DirtyPage {
  private readonly route = inject(ActivatedRoute); private readonly fb = inject(FormBuilder); private readonly service = inject(TaxonomyApi); private readonly cdr = inject(ChangeDetectorRef);
  protected readonly kind = this.route.snapshot.data['kind'] as 'categories' | 'genres'; protected get singular(): string { return this.kind === 'categories' ? 'categoría' : 'género'; } protected get plural(): string { return this.kind === 'categories' ? 'categorías' : 'géneros'; } protected get title(): string { return this.kind === 'categories' ? 'Categorías' : 'Géneros'; } protected get description(): string { return `Organiza los juegos para que el catálogo y sus filtros sean fáciles de recorrer.`; }
  protected state: 'loading' | 'ready' | 'error' = 'loading'; protected items: TaxonomyItem[] = []; protected error = ''; protected notice = ''; protected noticeIsError = false; protected editingId = ''; protected saving = false;
  protected readonly form = this.fb.nonNullable.group({ nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]] });
  ngOnInit(): void { void this.load(); }
  hasUnsavedChanges(): boolean { return this.form.dirty; }
  protected async load(): Promise<void> { this.state = 'loading'; this.error = ''; try { this.items = await this.service.list(this.kind); this.state = 'ready'; } catch (e) { this.error = e instanceof Error ? e.message : 'Inténtalo de nuevo.'; this.state = 'error'; } finally { this.cdr.markForCheck(); } }
  protected edit(item: TaxonomyItem): void { this.editingId = item.id; this.form.setValue({ nombre: item.nombre }); this.form.markAsPristine(); this.notice = ''; }
  protected cancelEdit(): void { this.editingId = ''; this.form.reset({ nombre: '' }); this.notice = ''; }
  protected async save(): Promise<void> { this.form.markAllAsTouched(); if (this.form.invalid || this.saving) return; this.saving = true; this.notice = ''; const wasEditing = Boolean(this.editingId); try { const name = this.form.controls.nombre.value.trim(); if (this.editingId) await this.service.update(this.kind, this.editingId, name); else await this.service.create(this.kind, name); this.editingId = ''; this.form.reset({ nombre: '' }); this.notice = `${this.singular[0]!.toLocaleUpperCase()}${this.singular.slice(1)} ${wasEditing ? 'actualizada' : 'guardada'} correctamente.`; this.noticeIsError = false; await this.load(); } catch (e) { this.notice = e instanceof ServiceError && e.status === 409 ? `No se pudo guardar: ${e.message}` : e instanceof Error ? e.message : 'No se pudo guardar.'; this.noticeIsError = true; } finally { this.saving = false; this.cdr.markForCheck(); } }
  protected async remove(item: TaxonomyItem): Promise<void> { if (!window.confirm(`¿Eliminar ${this.singular} «${item.nombre}»? Esta acción no se puede deshacer.`)) return; this.notice = ''; try { await this.service.delete(this.kind, item.id); this.items = this.items.filter((value) => value.id !== item.id); this.notice = `${this.singular} eliminada.`; this.noticeIsError = false; } catch (e) { this.notice = e instanceof ServiceError && e.status === 409 ? `No se puede eliminar mientras esté asignada: ${e.message}` : e instanceof Error ? e.message : 'No se pudo eliminar.'; this.noticeIsError = true; } finally { this.cdr.markForCheck(); } }
}
