import { Component, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ProjectStoreService } from '../../core/services/project-store.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({ selector: 'app-overview', standalone: true, imports: [DatePipe, IconComponent], template: `
  <div class="animate-in space-y-8"><div><h1 class="text-3xl font-bold text-slate-800 dark:text-white">Project overview</h1><p class="mt-2 text-slate-500">A live summary of delivery health and upcoming work.</p></div>
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">@for (card of cards(); track card.label) {<article class="rounded-3xl border-2 border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"><div class="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><app-icon [name]="card.icon"/></div><p class="text-3xl font-bold dark:text-white">{{ card.value }}</p><p class="mt-1 text-sm font-bold text-slate-400">{{ card.label }}</p></article>}</div>
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3"><section class="rounded-3xl border-2 border-slate-100 bg-white p-6 lg:col-span-2 dark:border-slate-700 dark:bg-slate-800"><h2 class="mb-5 font-bold dark:text-white">Upcoming deadlines</h2><div class="space-y-3">@for (project of upcoming(); track project.id) {<div class="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-700/50 dark:bg-slate-900/50"><div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-600">{{ project.progress }}%</div><div class="min-w-0 flex-1"><p class="truncate font-bold text-slate-700 dark:text-slate-200">{{ project.title }}</p><p class="mt-1 text-xs text-slate-400">{{ project.deadline | date:'MMM d, y' }}</p></div><div class="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><div class="h-full rounded-full bg-blue-500" [style.width.%]="project.progress"></div></div></div>}</div></section>
    <section class="flex flex-col items-center justify-center rounded-3xl border-2 border-slate-100 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-800"><h2 class="mb-6 self-start font-bold dark:text-white">Average completion</h2><div class="flex h-40 w-40 items-center justify-center rounded-full" [style.background]="'conic-gradient(#3b82f6 ' + averageProgress() * 3.6 + 'deg, #e2e8f0 0deg)'"><div class="flex h-28 w-28 items-center justify-center rounded-full bg-white dark:bg-slate-800"><span class="text-3xl font-bold dark:text-white">{{ averageProgress() }}%</span></div></div></section></div>
  </div>
` })
export class OverviewComponent {
  constructor(private store: ProjectStoreService) {}
  readonly upcoming = computed(() => [...this.store.projects()].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4));
  readonly averageProgress = computed(() => { const projects = this.store.projects(); return projects.length ? Math.round(projects.reduce((sum, item) => sum + item.progress, 0) / projects.length) : 0; });
  readonly cards = computed(() => {
    const projects = this.store.projects(); const tasks = projects.flatMap((project) => this.store.tasksFor(project));
    return [
      { label: 'Active projects', value: projects.length, icon: 'folder' },
      { label: 'Tasks completed', value: tasks.filter((task) => task.status === 'Done').length, icon: 'check' },
      { label: 'Total tasks', value: tasks.length, icon: 'chart' },
      { label: 'Overdue projects', value: projects.filter((project) => new Date(`${project.deadline}T23:59:59`) < new Date()).length, icon: 'clock' },
    ];
  });
}
