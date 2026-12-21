import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../shared/components/icon.component';

@Component({ selector: 'app-create-project', standalone: true, imports: [FormsModule, IconComponent], template: `
  <div class="animate-in mx-auto flex w-full max-w-2xl flex-col pt-8"><button class="mb-8 flex items-center gap-2 font-bold text-slate-500 hover:text-blue-600" (click)="cancel.emit()"><app-icon name="arrow-left" [size]="18"/> Cancel</button><section class="rounded-3xl border-2 border-slate-100 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-800"><div class="mb-8 flex items-center justify-between"><h1 class="text-3xl font-bold dark:text-white">Create a new project</h1><button class="rounded-xl p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-500" title="Reset form" (click)="reset()"><app-icon name="refresh"/></button></div><form class="space-y-8" (ngSubmit)="submit()"><div><label class="mb-2 block text-xs font-bold uppercase text-slate-400">Project title</label><input class="w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-6 py-4 text-lg font-medium outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" [class.border-rose-500]="titleError" placeholder="Ex: Spring Boot project" [(ngModel)]="title" name="title" required/><p class="mt-2 text-xs font-bold text-rose-500">{{ titleError }}</p></div><div><label class="mb-2 block text-xs font-bold uppercase text-slate-400">Description</label><textarea rows="4" class="w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-6 py-4 font-medium outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" placeholder="Describe the goals and technologies..." [(ngModel)]="description" name="description"></textarea></div><div><label class="mb-2 block text-xs font-bold uppercase text-slate-400">Deadline</label><input type="date" class="w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-6 py-4 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" [min]="today" [(ngModel)]="deadline" name="deadline" (ngModelChange)="validateDate()" required/><p class="mt-2 text-xs font-bold text-rose-500">{{ dateError }}</p></div><div class="flex gap-4 pt-2"><button type="button" class="rounded-2xl border-2 px-6 py-4 font-bold" (click)="reset()">Reset</button><button type="submit" class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 font-bold text-white shadow-xl disabled:opacity-50" [disabled]="!!dateError"><app-icon name="plus" [size]="20"/> Create project</button></div></form></section></div>
` })
export class CreateProjectComponent {
  @Output() save = new EventEmitter<{ title: string; description: string; deadline: string }>();
  @Output() cancel = new EventEmitter<void>();
  readonly today = new Date().toISOString().split('T')[0];
  title = ''; description = ''; deadline = this.today; titleError = ''; dateError = '';
  validateDate(): void { this.dateError = this.deadline < this.today ? 'The date cannot be in the past.' : ''; }
  submit(): void {
    if (!this.title.trim()) { this.titleError = 'The project title is required.'; return; }
    this.validateDate(); if (this.dateError) return;
    this.save.emit({ title: this.title.trim(), description: this.description.trim(), deadline: this.deadline });
  }
  reset(): void { this.title = ''; this.description = ''; this.deadline = this.today; this.titleError = ''; this.dateError = ''; }
}
