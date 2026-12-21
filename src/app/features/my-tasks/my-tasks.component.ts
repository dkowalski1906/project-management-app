import { Component, EventEmitter, Output, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Project, Task } from '../../models/entities';
import { ProjectStoreService } from '../../core/services/project-store.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({ selector: 'app-my-tasks', standalone: true, imports: [FormsModule, IconComponent], template: `
  <div class="animate-in space-y-6"><div><h1 class="text-3xl font-bold text-slate-800 dark:text-white">My tasks</h1><p class="mt-2 text-slate-500">Track every task assigned to you across projects.</p></div>
    <div class="flex flex-col gap-3 sm:flex-row"><div class="relative flex-1"><app-icon name="search" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" [size]="18"/><input class="w-full rounded-2xl border-2 border-slate-100 bg-white py-3 pl-11 pr-4 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800" [ngModel]="query()" (ngModelChange)="query.set($event)" placeholder="Search tasks..."/></div><div class="flex flex-wrap gap-2">@for (status of statuses; track status) {<button class="rounded-xl border-2 px-3 py-2 text-sm font-bold" [class.border-blue-500]="filter() === status" [class.bg-blue-50]="filter() === status" (click)="filter.set(status)">{{ status }}</button>}</div></div>
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">@for (item of filtered(); track item.projectId + '-' + item.id) {<button class="rounded-2xl border-2 border-slate-100 bg-white p-5 text-left transition-all hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800" (click)="openTask.emit({task: item, projectId: item.projectId!})"><div class="mb-3 flex items-center justify-between"><span class="text-xs font-bold uppercase text-blue-600">{{ item.projectTitle }}</span><span class="rounded-lg bg-blue-50 px-2 py-1 text-[10px] font-bold">{{ item.status }}</span></div><h3 class="font-bold text-slate-800 dark:text-white">{{ item.title }}</h3><p class="mt-3 flex items-center gap-1 text-xs text-slate-400"><app-icon name="clock" [size]="12"/>{{ item.deadline }}</p></button>} @empty {<div class="col-span-full py-16 text-center text-slate-400">No tasks match this view.</div>}</div>
  </div>
` })
export class MyTasksComponent {
  @Output() openTask = new EventEmitter<{ task: Task; projectId: number }>();
  readonly statuses = ['All', 'To Do', 'In Progress', 'Done'];
  readonly filter = signal('All');
  readonly query = signal('');
  readonly filtered = computed(() => {
    const tasks = this.store.projects().flatMap((project: Project) => this.store.tasksFor(project).map((item) => ({ ...item, projectTitle: project.title, projectId: project.id })));
    return tasks.filter((item) => (this.filter() === 'All' || item.status === this.filter()) && item.title.toLowerCase().includes(this.query().toLowerCase()));
  });
  constructor(private store: ProjectStoreService) {}
}
