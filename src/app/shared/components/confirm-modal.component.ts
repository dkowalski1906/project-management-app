import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({ selector: 'app-confirm-modal', standalone: true, imports: [IconComponent], template: `
  @if (open) {
    <div class="fixed inset-0 z-[80] flex items-center justify-center">
      <button class="fixed inset-0 bg-black/40 backdrop-blur-sm" aria-label="Close confirmation" (click)="cancel.emit()"></button>
      <section class="relative z-10 mx-4 w-full max-w-md rounded-2xl border-2 border-slate-100 bg-white p-6 text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600"><app-icon name="alert" [size]="24" /></div>
        <h2 class="mb-2 text-xl font-bold dark:text-white">Are you sure?</h2>
        <p class="mb-6 text-sm text-slate-500">{{ message || 'This action will permanently delete the item.' }}</p>
        <div class="flex justify-center gap-3"><button class="rounded-xl border-2 px-5 py-2.5 font-bold dark:border-slate-700 dark:text-slate-300" (click)="cancel.emit()">Cancel</button><button class="rounded-xl bg-rose-600 px-5 py-2.5 font-bold text-white" (click)="confirm.emit()">Delete</button></div>
      </section>
    </div>
  }
` })
export class ConfirmModalComponent {
  @Input() open = false;
  @Input() message = '';
  @Output() cancel = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();
}
