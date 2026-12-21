import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/entities';
import { IconComponent } from './icon.component';

@Component({ selector: 'app-user-modal', standalone: true, imports: [FormsModule, IconComponent], template: `
  @if (open) {<div class="fixed inset-0 z-[70] flex items-center justify-center"><button class="fixed inset-0 bg-black/40 backdrop-blur-sm" aria-label="Close" (click)="close.emit()"></button><section class="relative z-10 mx-4 w-full max-w-md rounded-3xl border-2 border-slate-100 bg-white p-8 shadow-2xl dark:border-slate-700 dark:bg-slate-900"><div class="mb-8 flex items-center justify-between"><h2 class="text-2xl font-bold text-slate-800 dark:text-white">{{ user ? 'Edit Member' : 'New Member' }}</h2><button class="rounded-full p-2 text-slate-500 hover:bg-slate-100" (click)="close.emit()"><app-icon name="close"/></button></div><form class="space-y-6" (ngSubmit)="submit()"><label class="block text-xs font-bold uppercase tracking-wider text-slate-400">Full name<input autofocus required class="mt-2 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-3 font-medium outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" placeholder="E.g. John Smith" [(ngModel)]="name" name="name"/></label><label class="block text-xs font-bold uppercase tracking-wider text-slate-400">Role / Specialty<input required class="mt-2 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-3 font-medium outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" placeholder="Ex: Frontend Dev" [(ngModel)]="role" name="role"/></label><button class="w-full rounded-2xl bg-blue-600 py-3 font-bold text-white shadow-lg">{{ user ? 'Save changes' : 'Add to team' }}</button></form></section></div>}
` })
export class UserModalComponent {
  @Input() open = false;
  @Input() set user(value: User | null) { this.current = value; this.name = value?.name ?? ''; this.role = value?.role ?? ''; }
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ id?: string; name: string; role: string }>();
  current: User | null = null; name = ''; role = '';
  submit(): void { if (this.name.trim() && this.role.trim()) { this.save.emit({ id: this.current?.id, name: this.name.trim(), role: this.role.trim() }); this.close.emit(); } }
}

