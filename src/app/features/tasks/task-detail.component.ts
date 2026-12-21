import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Comment, Task, ToastMessage } from '../../models/entities';
import { ProjectStoreService } from '../../core/services/project-store.service';
import { IconComponent } from '../../shared/components/icon.component';

@Component({ selector: 'app-task-detail', standalone: true, imports: [FormsModule, IconComponent], template: `
  @if (draft) {
    <div class="animate-in mx-auto flex w-full max-w-4xl flex-col pt-4 pb-20"><button class="mb-6 flex items-center gap-2 font-bold text-slate-500 hover:text-blue-600" (click)="back.emit()"><app-icon name="arrow-left" [size]="18"/> Back to project (Kanban board)</button><section class="mb-8 flex flex-col overflow-hidden rounded-3xl border-2 border-slate-100 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-800"><div class="border-b border-slate-100 p-8 dark:border-slate-700"><div class="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row"><div class="flex-1"><input class="h-auto w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-2 text-2xl font-bold outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" [class.border-rose-500]="titleError" placeholder="Task title" [(ngModel)]="draft.title" (ngModelChange)="titleError = ''"/><p class="mt-2 text-xs font-bold text-rose-500">{{ titleError }}</p></div><div class="flex items-center gap-3"><select class="rounded-xl border-2 border-slate-200 px-4 py-2 font-bold uppercase dark:border-slate-700 dark:bg-slate-900 dark:text-white" [(ngModel)]="draft.status"><option>To Do</option><option>In Progress</option><option>Done</option>@for (column of columns(); track column) {@if (column !== 'To Do' && column !== 'In Progress' && column !== 'Done') {<option>{{ column }}</option>}}</select><button class="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 font-bold text-white shadow-lg" [disabled]="!!dateError" (click)="save()"><app-icon name="check" [size]="18"/> Save</button>@if (!isNew) {<button class="rounded-xl bg-slate-50 p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:bg-slate-900/50" title="Delete task" (click)="requestDelete.emit(draft!)"><app-icon name="trash"/></button>}</div></div>
      <div class="space-y-3"><label class="block text-lg font-bold tracking-wide text-blue-500">Description</label><div class="overflow-hidden rounded-xl border-2 border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900"><div class="flex items-center gap-1 border-b border-slate-200 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-800"><button class="rounded-lg px-3 py-1.5 text-xs font-bold" [class.bg-blue-50]="preview === false" [class.text-blue-600]="preview === false" (click)="preview = false">Edit</button><button class="rounded-lg px-3 py-1.5 text-xs font-bold" [class.bg-blue-50]="preview" [class.text-blue-600]="preview" (click)="preview = true">Preview</button><span class="ml-auto px-2 text-[10px] font-medium text-slate-400">Markdown supported</span></div>@if (!preview) {<textarea class="min-h-[200px] w-full resize-y bg-transparent p-4 font-mono text-sm leading-relaxed outline-none dark:text-slate-200" [(ngModel)]="draft.description" placeholder="Task content (Markdown supported: # Title, - List, [ ] Checkbox...)"></textarea>} @else {<div class="min-h-[200px] bg-white p-4 text-slate-600 dark:bg-slate-900/50 dark:text-slate-300" [innerHTML]="previewHtml()" (click)="togglePreviewCheckbox($event)"></div>}</div></div></div>
      <div class="grid grid-cols-1 gap-8 border-b border-slate-100 bg-slate-50 p-8 md:grid-cols-3 dark:border-slate-700 dark:bg-slate-900/30"><label class="text-xs font-bold uppercase tracking-wider text-slate-400">Deadline<input type="date" class="mt-2 h-12 w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 text-slate-800 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" [min]="today" [(ngModel)]="draft.deadline" (ngModelChange)="validateDate()"/><span class="text-xs font-bold text-rose-500">{{ dateError }}</span></label><label class="text-xs font-bold uppercase tracking-wider text-slate-400">Assigned to<select class="mt-2 h-12 w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900 dark:text-white" [(ngModel)]="draft.assignee">@for (user of store.users(); track user.id) {<option [value]="user.name">{{ user.name }}</option>}</select></label><label class="text-xs font-bold uppercase tracking-wider text-slate-400">Created by<input class="mt-2 h-12 w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900 dark:text-white" [(ngModel)]="draft.creator"/></label></div></section>
      @if (!isNew) {<section class="rounded-3xl border-2 border-slate-100 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800"><div class="mb-8 flex items-center gap-3"><app-icon class="text-blue-500" name="message" [size]="24"/><h2 class="text-xl font-bold text-slate-800 dark:text-white">Comments</h2><span class="rounded-lg bg-slate-100 px-2 py-0.5 text-sm font-bold text-slate-500 dark:bg-slate-700">{{ comments.length }}</span></div><div class="mb-10 flex gap-4"><div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white">A</div><div class="flex flex-1 flex-col gap-3"><textarea class="w-full resize-none rounded-2xl border-2 border-slate-100 bg-slate-50 p-4 font-medium outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900" rows="3" [(ngModel)]="commentText" placeholder="Add a comment..."></textarea><div class="flex justify-end"><button class="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 font-bold text-white disabled:opacity-50" [disabled]="!commentText.trim()" (click)="addComment()"><app-icon name="send" [size]="18"/> Send</button></div></div></div><div class="space-y-8">@for (comment of comments; track comment.id) {<article class="flex gap-4"><div class="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-400 dark:bg-slate-700">{{ comment.user.charAt(0) }}</div><div class="flex-1 rounded-2xl rounded-tl-none border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50"><div class="mb-1 flex justify-between"><span class="text-sm font-bold text-slate-800 dark:text-white">{{ comment.user }}</span><span class="text-[10px] font-bold uppercase text-slate-400">{{ comment.date }}</span></div><p class="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{{ comment.text }}</p></div></article>}</div></section>}
    </div>
  }
` })
export class TaskDetailComponent implements OnChanges {
  @Input({ required: true }) task!: Task;
  @Input({ required: true }) projectId!: number;
  @Output() back = new EventEmitter<void>();
  @Output() requestDelete = new EventEmitter<Task>();
  @Output() toast = new EventEmitter<ToastMessage>();
  draft?: Task;
  comments: Comment[] = [];
  commentText = ''; titleError = ''; dateError = ''; preview = false;
  readonly today = new Date().toISOString().split('T')[0];
  constructor(readonly store: ProjectStoreService) {}
  ngOnChanges(changes: SimpleChanges): void { if (changes['task']) { this.draft = { ...this.task, comments: [...(this.task.comments ?? [])] }; this.comments = [...(this.task.comments ?? [])]; this.titleError = this.dateError = ''; } }
  get isNew(): boolean { return !this.draft?.id; }
  columns(): string[] { const project = this.store.getProject(this.projectId); return project ? this.store.columnsFor(project) : []; }
  validateDate(): void { this.dateError = !this.draft?.deadline || this.draft.deadline < this.today ? 'The date cannot be in the past.' : ''; }
  save(): void {
    if (!this.draft?.title.trim()) { this.titleError = 'The task title is required.'; this.toast.emit({ message: 'Error: Title is required', type: 'error' }); return; }
    this.validateDate(); if (this.dateError) { this.toast.emit({ message: 'Error: The date cannot be in the past', type: 'error' }); return; }
    const task = { ...this.draft, id: this.draft.id ?? Date.now(), title: this.draft.title.trim(), description: this.draft.description || '', comments: this.comments };
    this.store.updateTask(this.projectId, task); this.toast.emit({ message: this.isNew ? 'Task created successfully' : 'Task updated', type: 'success' }); this.back.emit();
  }
  addComment(): void { if (!this.commentText.trim()) return; this.comments = [{ id: Date.now(), user: 'Alex', text: this.commentText, date: 'Just now' }, ...this.comments]; this.commentText = ''; }
  previewHtml(): string {
    const source = this.draft?.description ?? ''; let index = 0;
    return source.split('\n').map((line) => {
      const start = index; index += line.length + 1;
      const match = line.match(/^\s*-\s\[([ x])\]\s(.*)$/);
      if (match) { const checkboxIndex = start + line.indexOf('['); const checked = match[1] === 'x'; return `<button type="button" class="my-1.5 flex w-full items-start gap-3 rounded p-1 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 ${checked ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-300'}" data-checkbox-index="${checkboxIndex}" data-checked="${checked}"><span class="h-5 w-5 rounded border-2 ${checked ? 'border-blue-500 bg-blue-500' : 'border-slate-300'}"></span><span>${this.escapeHtml(match[2])}</span></button>`; }
      const safe = this.escapeHtml(line);
      return safe.replace(/^### (.*)$/, '<h3 class="mt-3 mb-2 text-lg font-bold">$1</h3>').replace(/^## (.*)$/, '<h2 class="mt-4 mb-3 border-b pb-1 text-xl font-bold">$1</h2>').replace(/^# (.*)$/, '<h1 class="mt-5 mb-4 text-2xl font-bold">$1</h1>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>').replace(/^- (.*)$/, '<li class="ml-4 list-disc">$1</li>') || '<br>';
    }).join('<br>');
  }
  togglePreviewCheckbox(event: MouseEvent): void {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-checkbox-index]');
    if (!target || !this.draft) return;
    const index = Number(target.dataset['checkboxIndex']); const checked = target.dataset['checked'] === 'true';
    this.draft = { ...this.draft, description: `${this.draft.description.slice(0, index)}[${checked ? ' ' : 'x'}]${this.draft.description.slice(index + 3)}` };
  }
  private escapeHtml(value: string): string { return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
}

