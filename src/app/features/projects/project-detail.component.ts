import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Project, Task, ToastMessage } from '../../models/entities';
import { ProjectStoreService } from '../../core/services/project-store.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({ selector: 'app-project-detail', standalone: true, imports: [FormsModule, DatePipe, IconComponent], template: `
  @if (project) {
    <div class="animate-in flex h-full flex-col"><div class="mb-8"><button class="mb-6 flex items-center gap-2 font-bold text-slate-500 hover:text-blue-600" (click)="back.emit()"><app-icon name="arrow-left" [size]="18"/> Back to home (all projects)</button><div class="flex flex-col justify-between gap-8 md:flex-row"><div class="flex-1 space-y-4"><div class="flex flex-wrap items-center gap-4"><h1 class="text-4xl font-bold text-slate-800 dark:text-white">{{ project.title }}</h1><span class="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-600"><app-icon name="clock" [size]="16"/> Deadline: {{ project.deadline | date:'d MMMM y' }}</span></div><p class="max-w-3xl leading-relaxed text-slate-600 dark:text-slate-400">{{ project.description }}</p><div class="flex max-w-md items-center gap-3"><div class="h-3 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full bg-blue-500 transition-all" [style.width.%]="progress()"></div></div><span class="text-xs font-bold">{{ progress() }}%</span></div></div><div class="flex flex-col gap-6"><div><p class="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">Participants</p><div class="flex items-center -space-x-3">@for (memberId of project.members; track memberId) {<span class="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-slate-200 font-bold text-slate-600 dark:border-slate-900 dark:bg-slate-700 dark:text-slate-300" [title]="userName(memberId)">{{ userName(memberId).charAt(0) }}</span>}<button class="z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-blue-50 text-blue-600 hover:bg-blue-100 dark:border-slate-900" (click)="addMember.emit()"><app-icon name="plus" [size]="16"/></button></div></div><div><p class="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">Task summary</p><div class="flex w-fit items-center gap-4 rounded-2xl border-2 border-slate-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800"><span class="font-bold">{{ stats().todo }} <i class="inline-block h-2.5 w-2.5 rounded-full bg-rose-500"></i></span><span class="font-bold">{{ stats().doing }} <i class="inline-block h-2.5 w-2.5 rounded-full bg-amber-400"></i></span><span class="font-bold">{{ stats().done }} <i class="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500"></i></span></div></div></div></div></div>
      <div class="mb-8 flex gap-4 border-b pb-6 dark:border-slate-800"><button class="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 font-bold text-white shadow-lg" (click)="createTask.emit()"><app-icon name="plus" [size]="18"/> New task</button><div class="flex items-center">@if (addingColumn()) {<div class="flex animate-in gap-2"><input autofocus class="rounded-2xl border-2 px-4 py-3 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" placeholder="Name..." [(ngModel)]="newColumn" (keydown.enter)="addColumn()"/><button class="rounded-2xl bg-blue-600 p-3 text-white" (click)="addColumn()"><app-icon name="check"/></button><button class="rounded-2xl bg-slate-200 p-3" (click)="addingColumn.set(false)"><app-icon name="close"/></button></div>} @else {<button class="flex items-center gap-2 rounded-2xl border-2 bg-white px-6 py-3 font-bold text-slate-600 hover:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300" (click)="addingColumn.set(true)"><app-icon name="layout" [size]="18"/> New column</button>}</div></div>
      <div class="flex-1 overflow-x-auto pb-10" #columnsContainer><div class="flex h-full min-w-max items-start gap-8">@for (column of columns(); track column) {<section class="group/column flex h-full w-80 flex-shrink-0 flex-col rounded-2xl border-2 border-transparent transition-all" [class.bg-blue-100/70]="hoverColumn() === column" [attr.draggable]="editingColumn() !== column" (dragstart)="startColumnDrag($event, column)" (dragover)="dragOverColumn($event, column)" (dragleave)="leaveColumn()" (drop)="dropOnColumn($event, column)">
        <header class="mb-4 flex min-h-10 items-center justify-between px-3 py-2">@if (editingColumn() === column) {<input class="w-full rounded-lg border-2 border-blue-500 px-2 py-1 text-sm font-bold outline-none dark:bg-slate-800 dark:text-white" [(ngModel)]="editColumnName" (blur)="renameColumn(column)" (keydown.enter)="renameColumn(column)"/>} @else {<div class="flex w-full items-center gap-2"><span class="h-3 w-3 rounded-full" [class.bg-emerald-500]="column === 'Done'" [class.bg-amber-400]="column === 'In Progress'" [class.bg-rose-500]="column !== 'Done' && column !== 'In Progress'"></span><h2 class="flex-1 truncate text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">{{ column }}</h2><span class="rounded-full border-2 border-slate-100 bg-white px-2 py-0.5 text-xs font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-800">{{ tasksFor(column).length }}</span></div>}
          @if (tasksFor(column).length === 0 && editingColumn() !== column) {<div class="ml-2 flex gap-1 opacity-0 transition-opacity group-hover/column:opacity-100"><button class="rounded-lg p-1.5 text-slate-400 hover:text-blue-500" title="Rename column" (click)="editColumn(column)"><app-icon name="edit" [size]="12"/></button><button class="rounded-lg p-1.5 text-slate-400 hover:text-rose-500" title="Delete column" (click)="deleteColumn.emit({projectId: project!.id, column})"><app-icon name="trash" [size]="12"/></button></div>}</header>
        <div class="min-h-[200px] flex-1 space-y-3 rounded-xl px-2 pb-4" [class.border-2]="tasksFor(column).length === 0" [class.border-dashed]="tasksFor(column).length === 0" [class.border-slate-200]="tasksFor(column).length === 0">@for (task of tasksFor(column); track task.id) {<article class="relative z-10 cursor-grab rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md active:cursor-grabbing dark:border-slate-700 dark:bg-slate-800" draggable="true" (dragstart)="startTaskDrag($event, task)" (click)="editTask.emit(task)"><div class="mb-3 flex items-start justify-between"><span class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400"><app-icon name="tag" [size]="10"/>{{ task.tag || 'General' }}</span><span class="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase" [class.bg-rose-100]="task.priority === 'High'" [class.text-rose-600]="task.priority === 'High'" [class.bg-amber-100]="task.priority === 'Medium'" [class.text-amber-600]="task.priority === 'Medium'" [class.bg-blue-100]="task.priority !== 'High' && task.priority !== 'Medium'">{{ task.priority }}</span></div><h3 class="mb-4 text-sm font-bold leading-relaxed text-slate-800 dark:text-slate-200">{{ task.title }}</h3><div class="flex items-end justify-between border-t border-slate-200 pt-2 dark:border-slate-700"><span class="text-xs text-slate-500">{{ task.assignee }}</span><span class="flex items-center gap-1 text-[10px] font-bold text-slate-400"><app-icon name="clock" [size]="10"/>{{ task.deadline }}</span></div></article>}</div>
      </section>}</div></div>
    </div>
  }
` })
export class ProjectDetailComponent implements OnChanges {
  @Input({ required: true }) projectId!: number;
  @Input() reloadKey = 0;
  @Output() back = new EventEmitter<void>();
  @Output() createTask = new EventEmitter<void>();
  @Output() editTask = new EventEmitter<Task>();
  @Output() addMember = new EventEmitter<void>();
  @Output() deleteColumn = new EventEmitter<{ projectId: number; column: string }>();
  @Output() toast = new EventEmitter<ToastMessage>();
  project?: Project;
  readonly columns = signal<string[]>([]);
  readonly tasks = signal<Task[]>([]);
  readonly addingColumn = signal(false);
  readonly editingColumn = signal<string | null>(null);
  readonly hoverColumn = signal<string | null>(null);
  editColumnName = ''; newColumn = '';
  private draggingTaskId: number | null = null;
  private draggingColumn: string | null = null;

  constructor(private store: ProjectStoreService) {}
  ngOnChanges(changes: SimpleChanges): void { if (changes['projectId'] || changes['reloadKey']) this.load(); }
  private load(): void { this.project = this.store.getProject(Number(this.projectId)); if (!this.project) return; this.tasks.set(this.store.tasksFor(this.project)); this.columns.set(this.store.columnsFor(this.project)); }
  stats(): { todo: number; doing: number; done: number } { return { todo: this.tasks().filter((item) => item.status === 'To Do').length, doing: this.tasks().filter((item) => item.status === 'In Progress').length, done: this.tasks().filter((item) => item.status === 'Done').length }; }
  progress(): number { const s = this.stats(); return this.tasks().length ? Math.round((s.done / this.tasks().length) * 100) : 0; }
  tasksFor(column: string): Task[] { return this.tasks().filter((task) => task.status === column); }
  userName(id: string): string { return this.store.users().find((user) => user.id === id)?.name ?? ''; }
  private persist(): void { if (!this.project) return; this.store.saveTasks(this.project.id, this.tasks()); this.store.saveColumns(this.project.id, this.columns()); }
  startTaskDrag(event: DragEvent, task: Task): void { this.draggingTaskId = task.id; event.dataTransfer?.setData('taskid', String(task.id)); }
  startColumnDrag(event: DragEvent, column: string): void { this.draggingColumn = column; event.dataTransfer?.setData('colname', column); }
  dragOverColumn(event: DragEvent, column: string): void { event.preventDefault(); this.hoverColumn.set(column); }
  leaveColumn(): void { this.hoverColumn.set(null); }
  dropOnColumn(event: DragEvent, target: string): void {
    event.preventDefault(); this.hoverColumn.set(null);
    const taskId = Number(event.dataTransfer?.getData('taskid') || this.draggingTaskId);
    if (taskId) { this.tasks.update((items) => items.map((item) => item.id === taskId ? { ...item, status: target } : item)); this.persist(); return; }
    const source = event.dataTransfer?.getData('colname') || this.draggingColumn;
    if (!source || source === target) return;
    const columns = [...this.columns()]; const from = columns.indexOf(source); const to = columns.indexOf(target);
    if (from >= 0 && to >= 0) { const [moved] = columns.splice(from, 1); columns.splice(to, 0, moved); this.columns.set(columns); this.persist(); }
    this.draggingColumn = null;
  }
  addColumn(): void { const name = this.newColumn.trim(); if (!name || this.columns().includes(name)) return; this.columns.update((items) => [...items, name]); this.newColumn = ''; this.addingColumn.set(false); this.persist(); this.toast.emit({ message: 'Column added successfully', type: 'success' }); }
  editColumn(name: string): void { this.editColumnName = name; this.editingColumn.set(name); }
  renameColumn(oldName: string): void { const newName = this.editColumnName.trim(); if (newName && newName !== oldName && !this.columns().includes(newName)) { this.columns.update((items) => items.map((item) => item === oldName ? newName : item)); this.persist(); this.toast.emit({ message: 'Column renamed', type: 'success' }); } this.editingColumn.set(null); }
}



