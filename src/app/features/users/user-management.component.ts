import { Component, EventEmitter, Output } from '@angular/core';
import { Project, User } from '../../models/entities';
import { ProjectStoreService } from '../../core/services/project-store.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({ selector: 'app-user-management', standalone: true, imports: [IconComponent], template: `
  <div class="animate-in flex h-full flex-col pt-8"><div class="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center"><div><h1 class="mb-2 text-3xl font-bold text-slate-800 dark:text-white">Team Management</h1><p class="font-medium text-slate-500">Team directory and workload</p></div><button class="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 font-bold text-white shadow-lg" (click)="editUser.emit(null)"><app-icon name="plus"/> Add member</button></div>
    <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">@for (user of store.users(); track user.id) {<article class="group relative rounded-3xl border-2 border-slate-100 bg-white p-6 transition-all hover:shadow-xl dark:border-slate-700 dark:bg-slate-800"><div class="absolute right-4 top-4 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100"><button class="rounded-xl bg-slate-100 p-2 hover:bg-blue-100 hover:text-blue-600 dark:bg-slate-700" title="Edit" (click)="editUser.emit(user)"><app-icon name="edit" [size]="16"/></button>@if (user.id !== 'u1') {<button class="rounded-xl bg-slate-100 p-2 hover:bg-rose-100 hover:text-rose-600 dark:bg-slate-700" title="Delete" (click)="deleteUser.emit(user)"><app-icon name="trash" [size]="16"/></button>}</div><div class="mb-6 flex items-start"><div class="flex items-center gap-4"><div class="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-2xl font-bold text-slate-500 dark:bg-slate-700">{{ user.name.charAt(0) }}</div><div><h3 class="flex items-center gap-2 text-lg font-bold dark:text-white">{{ user.name }} @if (user.id === 'u1') {<span class="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] text-blue-700">Me</span>}</h3><span class="mt-1 inline-block rounded-lg border border-slate-100 bg-slate-50 px-2 py-1 text-xs font-bold uppercase text-slate-500 dark:border-slate-700 dark:bg-slate-900">{{ user.role }}</span></div></div></div>
    <div class="space-y-4"><div class="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50"><span class="flex items-center gap-3 text-sm font-bold text-slate-600 dark:text-slate-300"><app-icon name="folder"/> Active projects</span><strong class="text-xl dark:text-white">{{ activeProjects(user) }}</strong></div><div class="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50"><span class="flex items-center gap-3 text-sm font-bold text-slate-600 dark:text-slate-300"><app-icon name="chart"/> Tasks in progress</span><strong class="text-xl dark:text-white">{{ activeTasks(user) }}</strong></div></div></article>}</div>
  </div>
` })
export class UserManagementComponent {
  @Output() editUser = new EventEmitter<User | null>();
  @Output() deleteUser = new EventEmitter<User>();
  constructor(readonly store: ProjectStoreService) {}
  activeProjects(user: User): number { return this.store.projects().filter((project: Project) => project.members.includes(user.id)).length; }
  activeTasks(user: User): number { return this.store.projects().reduce((sum, project) => sum + this.store.tasksFor(project).filter((task) => task.assignee === user.name && task.status !== 'Done').length, 0); }
}

