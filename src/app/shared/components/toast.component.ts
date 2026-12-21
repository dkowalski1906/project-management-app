import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { IconComponent } from './icon.component';
import { ToastMessage } from '../../models/entities';

@Component({ selector: 'app-toast', standalone: true, imports: [IconComponent], template: `
  @if (toast) {
    <div class="fixed bottom-6 right-6 z-[100] flex items-center gap-4 rounded-2xl px-6 py-4 font-bold text-white shadow-2xl" [class.bg-emerald-500]="toast.type === 'success'" [class.bg-rose-500]="toast.type === 'error'" [class.bg-slate-800]="toast.type === 'info'" role="status">
      <span class="flex items-center gap-3"><app-icon [name]="toast.type === 'success' ? 'check' : 'alert'" [size]="20" />{{ toast.message }}</span>
      @if (toast.action) { <button class="ml-2 rounded-lg bg-white/20 px-3 py-1 text-xs uppercase tracking-wider hover:bg-white/30" (click)="runAction()">{{ toast.action.label }}</button> }
      <button class="ml-1 rounded p-1 hover:bg-white/20" aria-label="Dismiss notification" (click)="dismiss.emit()"><app-icon name="close" [size]="16" /></button>
    </div>
  }
` })
export class ToastComponent implements OnChanges, OnDestroy {
  @Input() toast: ToastMessage | null = null;
  @Output() dismiss = new EventEmitter<void>();
  private timer?: ReturnType<typeof setTimeout>;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['toast']) {
      if (this.timer) clearTimeout(this.timer);
      if (this.toast) this.timer = setTimeout(() => this.dismiss.emit(), 4000);
    }
  }

  runAction(): void {
    this.toast?.action?.onClick();
    this.dismiss.emit();
  }

  ngOnDestroy(): void { if (this.timer) clearTimeout(this.timer); }
}
