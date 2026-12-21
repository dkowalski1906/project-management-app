import { Component, signal } from '@angular/core';
import { Project, Task, ToastMessage, User } from './models/entities';
import { ProjectStoreService } from './core/services/project-store.service';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProjectDetailComponent } from './features/projects/project-detail.component';
import { CreateProjectComponent } from './features/projects/create-project.component';
import { TaskDetailComponent } from './features/tasks/task-detail.component';
import { UserManagementComponent } from './features/users/user-management.component';
import { OverviewComponent } from './features/overview/overview.component';
import { MyTasksComponent } from './features/my-tasks/my-tasks.component';
import { IconComponent } from './shared/components/icon.component';
import { ToastComponent } from './shared/components/toast.component';
import { ConfirmModalComponent } from './shared/components/confirm-modal.component';
import { UserModalComponent } from './shared/components/user-modal.component';

@Component({
  selector: 'app-root', standalone: true,
  imports: [DashboardComponent, ProjectDetailComponent, CreateProjectComponent, TaskDetailComponent, UserManagementComponent, OverviewComponent, MyTasksComponent, IconComponent, ToastComponent, ConfirmModalComponent, UserModalComponent],
  template: `
    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div class="mx-auto flex min-h-screen max-w-7xl flex-col p-4 md:p-8">
        <header class="mb-10 flex items-center justify-between"><div class="flex items-center gap-3"><button class="rounded-2xl bg-white p-3 shadow-sm transition-all hover:bg-slate-100 active:scale-95 dark:bg-slate-800 dark:hover:bg-slate-700" aria-label="Open menu" (click)="sidebarOpen.set(true)"><app-icon name="menu" [size]="28"/></button><button class="rounded-2xl bg-white p-3 text-slate-600 shadow-sm transition-all hover:bg-slate-100 active:scale-95 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700" title="Home" (click)="navigate('dashboard')"><app-icon name="home" [size]="24"/></button></div><button class="rounded-2xl border-2 bg-white p-3 shadow-sm transition-all dark:border-slate-700 dark:bg-slate-800" aria-label="Toggle dark mode" (click)="toggleDarkMode()"><app-icon [name]="darkMode() ? 'sun' : 'moon'" [size]="22"/></button></header>
        <main class="flex flex-1 flex-col">
          @if (view() === 'create_project') {<app-create-project (save)="createProject($event)" (cancel)="navigate('dashboard')"/>}
          @else if (view() === 'overview') {<app-overview/>}
          @else if (view() === 'my_tasks') {<app-my-tasks (openTask)="openTaskFromList($event.task, $event.projectId)"/>}
          @else if (view() === 'team') {<app-user-management (editUser)="openUserModal($event)" (deleteUser)="deleteUser($event)"/>}
          @else if (selectedTask()) {<app-task-detail [task]="selectedTask()!" [projectId]="selectedProjectId()!" (back)="backFromTask()" (requestDelete)="deleteTask($event)" (toast)="notify($event)"/>}
          @else if (selectedProjectId() !== null) {<app-project-detail [projectId]="selectedProjectId()!" [reloadKey]="detailReload()" (back)="selectedProjectId.set(null)" (createTask)="createTask()" (editTask)="selectedTask.set($event)" (addMember)="memberModalOpen.set(true)" (deleteColumn)="deleteColumn($event)" (toast)="notify($event)"/>}
          @else {<app-dashboard (openProject)="selectedProjectId.set($event.id)" (create)="navigate('create_project')" (removeProject)="deleteProject($event)"/>}
        </main>
        <footer class="mt-20 border-t border-slate-200 py-8 text-center dark:border-slate-800"><p class="text-sm font-medium text-slate-500 dark:text-slate-400">&copy; 2026 Project Dashboard. All rights reserved.</p><div class="mt-2 flex justify-center gap-6"><a href="#" class="text-xs text-slate-400 hover:text-blue-600">Legal notice</a><a href="#" class="text-xs text-slate-400 hover:text-blue-600">Privacy policy</a><a href="#" class="text-xs text-slate-400 hover:text-blue-600">Support</a></div></footer>
      </div>
      <div class="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity" [class.pointer-events-none]="!sidebarOpen()" [class.opacity-0]="!sidebarOpen()" [class.opacity-100]="sidebarOpen()" (click)="sidebarOpen.set(false)"></div>
      <aside class="fixed left-0 top-0 z-50 h-full w-72 transform bg-white shadow-2xl transition-transform duration-300 dark:bg-slate-900" [class.translate-x-0]="sidebarOpen()" [class.-translate-x-full]="!sidebarOpen()"><div class="flex items-center justify-between border-b p-6 dark:border-slate-800"><h2 class="text-2xl font-bold dark:text-white">Menu</h2><button class="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800" (click)="sidebarOpen.set(false)"><app-icon name="close"/></button></div><nav class="space-y-3 p-4">@for (item of navItems; track item.id) {<button class="flex w-full items-center gap-4 rounded-2xl px-5 py-4 font-bold transition-all" [class.bg-blue-50]="view() === item.id" [class.text-blue-600]="view() === item.id" [class.text-slate-600]="view() !== item.id" [class.dark:text-slate-300]="view() !== item.id" (click)="navigate(item.id); sidebarOpen.set(false)"><app-icon [name]="item.icon" [size]="22"/>{{ item.label }}</button>}</nav><div class="absolute bottom-0 w-full border-t p-6 dark:border-slate-800"><div class="flex items-center gap-3"><div class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">A</div><div><p class="text-sm font-bold dark:text-white">Alexandre</p><p class="text-xs text-slate-500">Admin</p></div></div></div></aside>
      <app-user-modal [open]="userModalOpen()" [user]="editingUser()" (close)="userModalOpen.set(false)" (save)="saveUser($event)"/>
      @if (memberModalOpen()) {<div class="fixed inset-0 z-[70] flex items-center justify-center"><button class="fixed inset-0 bg-black/40 backdrop-blur-sm" aria-label="Close add member" (click)="memberModalOpen.set(false)"></button><section class="relative z-10 mx-4 flex w-full max-w-sm flex-col rounded-3xl border-2 border-slate-100 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"><div class="mb-6 flex items-center justify-between"><h3 class="text-lg font-bold dark:text-white">Add to project</h3><button class="rounded-full p-2 text-slate-500 hover:bg-slate-100" (click)="memberModalOpen.set(false)"><app-icon name="close"/></button></div>@if (availableUsers().length === 0) {<p class="py-6 text-center text-sm font-medium text-slate-500">Everyone is already assigned!</p>} @else {<div class="space-y-2">@for (user of availableUsers(); track user.id) {<button class="group flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all hover:border hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800" (click)="addMember(user)"><span class="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">{{ user.name.charAt(0) }}</span><span class="flex flex-col"><b class="text-slate-700 group-hover:text-blue-600 dark:text-slate-200">{{ user.name }}</b><small class="text-slate-400">{{ user.role }}</small></span><app-icon class="ml-auto" name="plus" [size]="16"/></button>}</div>}</section></div>}
      <app-confirm-modal [open]="confirmState() !== null" [message]="confirmState()?.message ?? ''" (cancel)="confirmState.set(null)" (confirm)="runConfirm()"/>
      <app-toast [toast]="toast()" (dismiss)="toast.set(null)"/>
    </div>
  `,
})
export class AppComponent {
  readonly view = signal('dashboard');
  readonly selectedProjectId = signal<number | null>(null);
  readonly selectedTask = signal<Task | null>(null);
  readonly sidebarOpen = signal(false);
  readonly darkMode = signal(localStorage.getItem('darkMode') === 'true');
  readonly memberModalOpen = signal(false);
  readonly userModalOpen = signal(false);
  readonly editingUser = signal<User | null>(null);
  readonly toast = signal<ToastMessage | null>(null);
  readonly confirmState = signal<{ message: string; action: () => void } | null>(null);
  readonly detailReload = signal(0);
  readonly navItems = [
    { id: 'dashboard', label: 'Projects', icon: 'folder' },
    { id: 'overview', label: 'Overview', icon: 'chart' },
    { id: 'my_tasks', label: 'My tasks', icon: 'check' },
    { id: 'team', label: 'Team', icon: 'users' },
    { id: 'create_project', label: 'New project', icon: 'plus' },
  ];

  constructor(readonly store: ProjectStoreService) {
    if (this.darkMode()) document.documentElement.classList.add('dark');
  }

  toggleDarkMode(): void { this.darkMode.update((value) => !value); document.documentElement.classList.toggle('dark', this.darkMode()); localStorage.setItem('darkMode', String(this.darkMode())); }
  navigate(view: string): void { this.view.set(view); this.selectedProjectId.set(null); this.selectedTask.set(null); }
  createProject(input: { title: string; description: string; deadline: string }): void {
    const project = this.store.addProject(input); this.selectedProjectId.set(project.id); this.view.set('dashboard'); this.notify({ message: 'Project created successfully', type: 'success' });
  }
  createTask(): void { this.selectedTask.set({ id: null, title: '', description: '', status: 'To Do', priority: 'Medium', tag: 'General', assignee: this.store.users()[0]?.name ?? 'Alex', deadline: new Date().toISOString().split('T')[0], creator: 'Admin', comments: [] }); }
  openTaskFromList(task: Task, projectId: number): void { this.selectedProjectId.set(projectId); this.selectedTask.set(task); this.view.set('dashboard'); }
  backFromTask(): void { this.selectedTask.set(null); }
  notify(message: ToastMessage): void { this.toast.set(message); }
  deleteProject(project: Project): void { this.confirm(project.title ? `Permanently delete project "${project.title}"?` : '', () => { this.store.deleteProject(project.id); if (this.selectedProjectId() === project.id) this.selectedProjectId.set(null); this.notify({ message: 'Project deleted', type: 'success' }); }); }
  deleteTask(task: Task): void {
    const projectId = this.selectedProjectId(); if (projectId === null || task.id === null) return;
    this.confirm('This action will permanently delete the task.', () => {
      const project = this.store.getProject(projectId); if (!project) return;
      const remaining = this.store.tasksFor(project).filter((item) => item.id !== task.id); this.store.saveTasks(projectId, remaining); this.selectedTask.set(null);
      this.notify({ message: 'Task deleted', type: 'info', action: { label: 'Cancel', onClick: () => { const latest = this.store.getProject(projectId); if (latest) this.store.saveTasks(projectId, [...this.store.tasksFor(latest), task]); this.notify({ message: 'Task restored', type: 'success' }); } } });
    });
  }
  deleteColumn(event: { projectId: number; column: string }): void {
    this.confirm(`Do you really want to delete the column "${event.column}"?`, () => {
      const project = this.store.getProject(event.projectId); if (!project) return;
      this.store.saveColumns(event.projectId, this.store.columnsFor(project).filter((column) => column !== event.column)); this.detailReload.update((value) => value + 1); this.notify({ message: 'Column deleted', type: 'success' });
    });
  }
  openUserModal(user: User | null): void { this.editingUser.set(user); this.userModalOpen.set(true); }
  saveUser(input: { id?: string; name: string; role: string }): void {
    if (input.id) { this.store.saveUsers(this.store.users().map((user) => user.id === input.id ? { ...user, ...input } : user)); this.notify({ message: 'Profile updated', type: 'success' }); }
    else { this.store.saveUsers([...this.store.users(), { id: `u${Date.now()}`, name: input.name, role: input.role }]); this.notify({ message: 'Team member added', type: 'success' }); }
  }
  deleteUser(user: User): void {
    if (user.id === 'u1') { this.notify({ message: 'Cannot delete your own account', type: 'error' }); return; }
    this.confirm(`Remove ${user.name} from the team?`, () => { this.store.saveUsers(this.store.users().filter((item) => item.id !== user.id)); this.notify({ message: 'Team member removed', type: 'success' }); });
  }
  availableUsers(): User[] { const project = this.store.getProject(this.selectedProjectId() ?? -1); return project ? this.store.users().filter((user) => !project.members.includes(user.id)) : []; }
  addMember(user: User): void { const project = this.store.getProject(this.selectedProjectId() ?? -1); if (!project) return; this.store.updateProject(project.id, { members: [...project.members, user.id] }); this.detailReload.update((value) => value + 1); this.memberModalOpen.set(false); this.notify({ message: 'Team member added to project', type: 'success' }); }
  private confirm(message: string, action: () => void): void { this.confirmState.set({ message, action }); }
  runConfirm(): void { const confirmation = this.confirmState(); if (!confirmation) return; this.confirmState.set(null); confirmation.action(); }
}
