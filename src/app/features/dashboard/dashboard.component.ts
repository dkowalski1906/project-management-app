import { Component, EventEmitter, Output, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Project, ProjectFilters, SortConfig, SortKey, User } from '../../models/entities';
import { ProjectStoreService } from '../../core/services/project-store.service';
import { filterAndSortProjects } from '../../models/project-filters';
import { IconComponent } from '../../shared/components/icon.component';

@Component({ selector: 'app-dashboard', standalone: true, imports: [FormsModule, DatePipe, IconComponent], template: `
  <div class="flex flex-1 flex-col animate-in">
    <div class="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
      <div><h1 class="mb-2 text-4xl font-light tracking-tight text-slate-400 md:text-5xl dark:text-slate-500">Hello <strong class="text-slate-800 dark:text-white">Alex!</strong></h1><p class="text-xl font-medium text-blue-600 dark:text-blue-400">Here are your projects</p></div>
      <button class="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-500/20" (click)="create.emit()"><app-icon name="plus" [size]="20"/> New project</button>
    </div>
    <div class="mb-8 flex gap-4">
      <div class="relative flex-1"><app-icon class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" name="search" [size]="22"/><input class="w-full rounded-2xl border-2 bg-white py-4 pl-12 pr-4 shadow-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" placeholder="Search for a project..." [ngModel]="search()" (ngModelChange)="search.set($event)" /></div>
      <div class="flex items-center gap-2"><button class="flex h-full items-center gap-2 rounded-2xl border-2 bg-white px-4 shadow-sm hover:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" (click)="sortMenu.set(!sortMenu())" title="Sort projects"><app-icon name="sort" [size]="22"/><span class="hidden text-sm font-bold md:inline">{{ sortLabels[sort.key] }}</span></button>
        @if (sortMenu()) { <div class="absolute right-24 top-44 z-30 w-56 rounded-2xl border-2 border-slate-100 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-800"><p class="mb-2 px-1 text-xs font-bold uppercase text-slate-400">Sort criterion</p>@for (key of sortKeys; track key) {<button class="flex w-full justify-between rounded-xl px-3 py-2 text-left text-sm font-bold hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700" (click)="setSortKey(key)">{{ sortLabels[key] }} @if (sort.key === key) {<app-icon name="check" [size]="14"/>}</button>}<div class="mt-2 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900"><button class="flex-1 rounded-lg py-2" [class.bg-white]="sort.direction === 'asc'" (click)="setSortDirection('asc')">↑</button><button class="flex-1 rounded-lg py-2" [class.bg-white]="sort.direction === 'desc'" (click)="setSortDirection('desc')">↓</button></div></div> }
        <button class="relative rounded-2xl border-2 p-4 shadow-sm" [class.bg-blue-50]="activeFilterCount() > 0" [class.border-blue-200]="activeFilterCount() > 0" (click)="filterOpen.set(!filterOpen())" title="Filters"><app-icon name="filter"/>@if (activeFilterCount() > 0) {<span class="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-xs font-bold text-white">{{ activeFilterCount() }}</span>}</button>
        @if (activeFilterCount() > 0) { <button class="rounded-2xl p-4 text-rose-500 hover:bg-rose-50" title="Clear filters" (click)="resetFilters()"><app-icon name="close" [size]="24"/></button> }
      </div>
    </div>
    @if (filterOpen()) {
      <section class="mb-8 rounded-3xl border-2 border-slate-100 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900">
        <div class="mb-4 flex justify-between"><h2 class="font-bold dark:text-white">Filters and sorting</h2><button class="text-slate-500" (click)="filterOpen.set(false)"><app-icon name="close"/></button></div>
        <div class="grid gap-6 md:grid-cols-2"><div><label class="mb-2 block text-xs font-bold uppercase text-slate-400">Progress range ({{ filters.progressMin }}% – {{ filters.progressMax }}%)</label><div class="flex gap-3"><input type="range" min="0" max="100" [ngModel]="filters.progressMin" (ngModelChange)="setProgressMin($event)"/><input type="range" min="0" max="100" [ngModel]="filters.progressMax" (ngModelChange)="setProgressMax($event)"/></div></div>
        <div><label class="mb-2 block text-xs font-bold uppercase text-slate-400">Upcoming deadline ({{ filters.deadlineMin }}–{{ filters.deadlineMax }} days)</label><div class="flex gap-3"><input type="range" min="0" max="180" [ngModel]="filters.deadlineMin" (ngModelChange)="setDeadlineMin($event)"/><input type="range" min="0" max="180" [ngModel]="filters.deadlineMax" (ngModelChange)="setDeadlineMax($event)"/></div><label class="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" [ngModel]="filters.showOverdue" (ngModelChange)="setShowOverdue($event)"/> Include overdue</label></div>
        <div><span class="mb-2 block text-xs font-bold uppercase text-slate-400">Team members</span><div class="flex flex-wrap gap-3">@for (user of store.users(); track user.id) {<label class="flex items-center gap-2 text-sm dark:text-slate-200"><input type="checkbox" [checked]="filters.selectedPeople.includes(user.id)" (change)="toggleUser(user.id)"/>{{ user.name }}</label>}</div></div>
        <div><span class="mb-2 block text-xs font-bold uppercase text-slate-400">Sort by</span><div class="flex flex-wrap gap-2">@for (key of sortKeys; track key) {<button class="rounded-xl border px-3 py-2 text-sm" [class.border-blue-500]="sort.key === key" (click)="setSortKey(key)">{{ sortLabels[key] }}</button>}</div><div class="mt-2 flex gap-2"><button class="rounded-xl border px-3 py-2" (click)="setSortDirection('asc')">Ascending</button><button class="rounded-xl border px-3 py-2" (click)="setSortDirection('desc')">Descending</button></div></div></div>
        <div class="mt-6 flex justify-end gap-3"><button class="rounded-xl border px-5 py-3" (click)="resetFilters()">Reset</button><button class="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white" (click)="filterOpen.set(false)">Apply</button></div>
      </section>
    }
    <div class="space-y-5">
      @for (project of visibleProjects(); track project.id; let idx = $index) {
        <article class="group relative cursor-pointer rounded-2xl border-2 border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-lg dark:border-slate-700 dark:bg-slate-800" [attr.draggable]="reorderEnabled()" (dragstart)="startDrag($event, project.id)" (dragover)="dragOver($event, project.id)" (drop)="dropProject($event)">
          <button class="absolute right-4 top-4 z-20 rounded-xl border border-slate-100 bg-white/80 p-2 text-slate-400 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-800" (click)="$event.stopPropagation(); removeProject.emit(project)" title="Delete project"><app-icon name="trash" [size]="18"/></button>
          <div class="flex flex-col justify-between gap-4 md:flex-row"><div class="min-w-0 flex-1 pr-8"><h2 class="truncate text-xl font-bold text-slate-800 group-hover:text-blue-600 dark:text-slate-100">{{ project.title }}</h2><p class="mb-3 mt-1 line-clamp-2 text-sm text-slate-500">{{ project.description }}</p><span class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold leading-none" [class.bg-rose-100]="isOverdue(project.deadline)" [class.text-rose-700]="isOverdue(project.deadline)" [class.bg-slate-100]="!isOverdue(project.deadline)"><app-icon class="shrink-0" name="clock" [size]="12"/><span>{{ isOverdue(project.deadline) ? 'Overdue' : (project.deadline | date:'d MMM y') }}</span></span></div>
          <div class="flex min-w-fit flex-col items-end gap-3"><div class="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900/50"><span class="text-sm font-bold">{{ project.stats.todo }} <i class="inline-block h-2.5 w-2.5 rounded-full bg-rose-500"></i></span><span class="text-sm font-bold">{{ project.stats.doing }} <i class="inline-block h-2.5 w-2.5 rounded-full bg-amber-400"></i></span><span class="text-sm font-bold">{{ project.stats.done }} <i class="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500"></i></span></div><div class="text-sm text-slate-500">{{ project.teamCount }} team member(s)</div></div></div>
          <div class="mt-4 flex items-center gap-3"><div class="h-3 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full bg-blue-500 transition-all" [style.width.%]="project.progress"></div></div><span class="min-w-8 text-right text-xs font-bold">{{ project.progress }}%</span></div>
          <button class="absolute inset-0" aria-label="Open {{ project.title }}" (click)="openProject.emit(project)"></button>
        </article>
      } @empty { <div class="py-16 text-center text-slate-400">No projects match your filters.</div> }
    </div>
  </div>
` })
export class DashboardComponent {
  @Output() openProject = new EventEmitter<Project>();
  @Output() create = new EventEmitter<void>();
  @Output() removeProject = new EventEmitter<Project>();
  readonly search = signal('');
  readonly filterOpen = signal(false);
  readonly sortMenu = signal(false);
  readonly sortKeys: SortKey[] = ['deadline', 'title', 'progress'];
  readonly sortLabels: Record<SortKey, string> = { deadline: 'Deadline', title: 'Name', progress: 'Progress' };
  sort: SortConfig = { key: 'deadline', direction: 'asc' };
  filters: ProjectFilters = { progressMin: 0, progressMax: 100, selectedPeople: [], deadlineMin: 0, deadlineMax: 180, showOverdue: true };
  private readonly revision = signal(0);
  private draggedId: number | null = null;
  private targetId: number | null = null;

  readonly activeFilterCount = computed(() => { this.revision(); return (this.filters.progressMin > 0 ? 1 : 0) + (this.filters.progressMax < 100 ? 1 : 0) + this.filters.selectedPeople.length + (this.filters.deadlineMin > 0 ? 1 : 0) + (this.filters.deadlineMax < 180 ? 1 : 0) + (!this.filters.showOverdue ? 1 : 0); });
  readonly reorderEnabled = computed(() => { this.revision(); return !this.search() && this.activeFilterCount() === 0 && this.sort.key === 'deadline' && this.sort.direction === 'asc'; });
  readonly visibleProjects = computed(() => {
    this.revision();
    return filterAndSortProjects(this.store.projects(), this.search(), this.filters, this.sort);
  });

  constructor(readonly store: ProjectStoreService) {}
  setSortKey(key: SortKey): void { this.sort = { ...this.sort, key }; this.revision.update((value) => value + 1); this.sortMenu.set(false); }
  setSortDirection(direction: 'asc' | 'desc'): void { this.sort = { ...this.sort, direction }; this.revision.update((value) => value + 1); }
  setShowOverdue(value: boolean): void { this.filters.showOverdue = value; this.revision.update((revision) => revision + 1); }
  isOverdue(value: string): boolean { return new Date(`${value}T23:59:59`).getTime() < Date.now(); }
  setProgressMin(value: number): void { this.filters.progressMin = Math.min(Number(value), this.filters.progressMax - 1); this.revision.update((revision) => revision + 1); }
  setProgressMax(value: number): void { this.filters.progressMax = Math.max(Number(value), this.filters.progressMin + 1); this.revision.update((revision) => revision + 1); }
  setDeadlineMin(value: number): void { this.filters.deadlineMin = Math.min(Number(value), this.filters.deadlineMax - 1); this.revision.update((revision) => revision + 1); }
  setDeadlineMax(value: number): void { this.filters.deadlineMax = Math.max(Number(value), this.filters.deadlineMin + 1); this.revision.update((revision) => revision + 1); }
  toggleUser(id: string): void { this.filters.selectedPeople = this.filters.selectedPeople.includes(id) ? this.filters.selectedPeople.filter((item) => item !== id) : [...this.filters.selectedPeople, id]; this.revision.update((revision) => revision + 1); }
  resetFilters(): void { this.filters = { progressMin: 0, progressMax: 100, selectedPeople: [], deadlineMin: 0, deadlineMax: 180, showOverdue: true }; this.sort = { key: 'deadline', direction: 'asc' }; this.revision.update((revision) => revision + 1); }
  startDrag(event: DragEvent, id: number): void { if (!this.reorderEnabled()) return; this.draggedId = id; event.dataTransfer?.setData('projectid', String(id)); }
  dragOver(event: DragEvent, id: number): void { if (!this.reorderEnabled()) return; event.preventDefault(); this.targetId = id; }
  dropProject(event: DragEvent): void {
    event.preventDefault();
    if (this.draggedId === null || this.targetId === null || this.draggedId === this.targetId) return;
    const projects = [...this.store.projects()]; const from = projects.findIndex((item) => item.id === this.draggedId); const to = projects.findIndex((item) => item.id === this.targetId);
    if (from >= 0 && to >= 0) { const [moved] = projects.splice(from, 1); projects.splice(to, 0, moved); this.store.saveProjects(projects); }
    this.draggedId = this.targetId = null;
  }
}

