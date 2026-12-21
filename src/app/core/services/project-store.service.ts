import { Injectable, signal } from '@angular/core';
import { Project, ProjectStats, Task, User } from '../../models/entities';

const DATA_VERSION = '2026-12-21-v1';
const COLUMNS = ['To Do', 'In Progress', 'Done'];

export const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Alex', role: 'Admin' },
  { id: 'u2', name: 'Sarah', role: 'Designer' },
  { id: 'u3', name: 'Mike', role: 'Backend Developer' },
  { id: 'u4', name: 'Emma', role: 'QA Tester' },
];

const task = (id: number, title: string, status: string, priority: string, tag: string, assignee: string, deadline: string, description: string): Task => ({
  id, title, status, priority, tag, assignee, deadline, description, comments: [],
});

const SEED_PROJECTS: Omit<Project, 'progress' | 'teamCount' | 'stats'>[] = [
  { id: 201, title: 'Spring Inventory API', description: 'Build and secure a Spring Boot backend for inventory and stock management.', deadline: '2026-12-10', members: ['u3', 'u4'], columns: COLUMNS, tasks: [
    task(2001, 'Design database schema', 'Done', 'High', 'Database', 'Mike', '2026-12-05', '# Objectives\n- [x] Define inventory entities\n- [x] Configure PostgreSQL\n- [x] Create service account'), task(2002, 'Implement stock endpoints', 'In Progress', 'High', 'Backend', 'Mike', '2026-12-08', '# Objectives\n- [x] Add CRUD endpoints\n- [x] Add validation\n- [x] Return consistent error responses'), task(2003, 'Add integration tests', 'In Progress', 'Medium', 'Testing', 'Emma', '2026-12-12', '# Objectives\n- [ ] Test stock movements\n- [ ] Test permission rules'), task(2004, 'Prepare API documentation', 'To Do', 'Low', 'Documentation', 'Mike', '2026-12-15', '# Objectives\n- [ ] Document endpoints\n- [ ] Publish request examples')
  ] },
  { id: 202, title: 'E-Commerce Website', description: 'Redesign the customer journey and modernize the responsive storefront.', deadline: '2026-12-28', members: ['u1', 'u2'], columns: COLUMNS, tasks: [
    task(2101, 'Create homepage wireframes', 'Done', 'High', 'Design', 'Sarah', '2026-12-15', '# Objectives\n- [x] Create desktop wireframe\n- [x] Create mobile wireframe'), task(2102, 'Build product catalog', 'In Progress', 'High', 'Frontend', 'Alex', '2026-12-24', '# Objectives\n- [ ] Build product grid\n- [ ] Add filters and sorting'), task(2103, 'Implement checkout flow', 'To Do', 'High', 'Frontend', 'Alex', '2026-12-27', '# Objectives\n- [ ] Build shipping step\n- [ ] Build payment step'), task(2104, 'Run usability tests', 'To Do', 'Medium', 'UX', 'Sarah', '2026-12-28', '# Objectives\n- [ ] Recruit test users\n- [ ] Validate critical flows')
  ] },
  { id: 203, title: 'Cloud Migration', description: 'Migrate core infrastructure to a secure and scalable hybrid cloud platform.', deadline: '2027-01-05', members: ['u3', 'u4'], columns: COLUMNS, tasks: [
    task(2201, 'Inventory cloud resources', 'Done', 'High', 'Cloud', 'Mike', '2026-12-18', '# Objectives\n- [x] List servers\n- [x] List dependencies'), task(2202, 'Configure network security', 'Done', 'High', 'Security', 'Mike', '2026-12-20', '# Objectives\n- [x] Create private subnets\n- [x] Configure firewall rules'), task(2203, 'Migrate database replica', 'Done', 'High', 'Database', 'Mike', '2027-01-02', '# Objectives\n- [ ] Synchronize replica\n- [ ] Run failover test'), task(2204, 'Validate production access', 'In Progress', 'Medium', 'QA', 'Emma', '2027-01-05', '# Objectives\n- [ ] Run smoke tests\n- [ ] Validate monitoring')
  ] },
  { id: 204, title: 'Fitness Mobile App', description: 'Create personalized workout tracking and nutrition insights for mobile users.', deadline: '2027-01-12', members: ['u1', 'u2', 'u4'], columns: COLUMNS, tasks: [
    task(2301, 'Build activity dashboard', 'Done', 'High', 'Mobile', 'Alex', '2026-12-20', '# Objectives\n- [x] Create dashboard layout\n- [x] Display activity cards'), task(2302, 'Add workout planning', 'Done', 'High', 'Mobile', 'Alex', '2026-12-28', '# Objectives\n- [x] Create workout editor\n- [x] Save custom plans'), task(2303, 'Integrate nutrition API', 'In Progress', 'Medium', 'API', 'Mike', '2027-01-08', '# Objectives\n- [ ] Connect nutrition service\n- [ ] Cache frequent results'), task(2304, 'Run device test matrix', 'To Do', 'Medium', 'QA', 'Emma', '2027-01-12', '# Objectives\n- [ ] Test Android devices\n- [ ] Test iOS devices')
  ] },
  { id: 205, title: 'Customer Analytics Platform', description: 'Deliver real-time dashboards and actionable insights for the customer success team.', deadline: '2027-01-21', members: ['u2', 'u3', 'u4'], columns: COLUMNS, tasks: [
    task(2401, 'Model analytics events', 'Done', 'High', 'Data', 'Mike', '2026-12-15', '# Objectives\n- [x] Define event taxonomy\n- [x] Define identifiers'), task(2402, 'Build ingestion pipeline', 'Done', 'High', 'Data', 'Mike', '2026-12-20', '# Objectives\n- [x] Ingest events\n- [x] Validate payloads'), task(2403, 'Create executive dashboard', 'Done', 'Medium', 'Analytics', 'Sarah', '2027-01-10', '# Objectives\n- [x] Build KPI cards\n- [x] Build trend charts'), task(2404, 'Complete analytics QA', 'Done', 'Medium', 'QA', 'Emma', '2027-01-18', '# Objectives\n- [x] Verify metrics\n- [x] Verify dashboard exports')
  ] },
];

function readJson<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) as T : fallback;
}

export function calculateStats(tasks: Task[]): ProjectStats {
  return {
    todo: tasks.filter((item) => item.status === 'To Do').length,
    doing: tasks.filter((item) => item.status === 'In Progress').length,
    done: tasks.filter((item) => item.status === 'Done').length,
  };
}

export function calculateProgress(tasks: Task[]): number {
  return tasks.length ? Math.round((tasks.filter((item) => item.status === 'Done').length / tasks.length) * 100) : 0;
}

@Injectable({ providedIn: 'root' })
export class ProjectStoreService {
  readonly users = signal<User[]>(readJson('users', INITIAL_USERS));
  readonly projects = signal<Project[]>(this.loadProjects());

  private loadProjects(): Project[] {
    const storedVersion = localStorage.getItem('dataVersion');
    const defaultProjects = SEED_PROJECTS.map((project) => {
      const tasks = readJson<Task[]>(`tasks_${project.id}`, project.tasks);
      return { ...project, tasks, columns: readJson<string[]>(`columns_${project.id}`, project.columns), progress: calculateProgress(tasks), teamCount: project.members.length, stats: calculateStats(tasks) };
    });
    if (storedVersion === DATA_VERSION && localStorage.getItem('projects')) {
      const storedProjects = readJson<Project[]>('projects', defaultProjects);
      const visibleProjects = storedProjects.filter((project) => project.title.trim().toLowerCase() !== 'ryry');
      if (visibleProjects.length !== storedProjects.length) {
        localStorage.setItem('projects', JSON.stringify(visibleProjects));
      }
      return visibleProjects;
    }
    localStorage.setItem('dataVersion', DATA_VERSION);
    localStorage.setItem('projects', JSON.stringify(defaultProjects));
    return defaultProjects;
  }

  saveUsers(users: User[]): void {
    this.users.set(users);
    localStorage.setItem('users', JSON.stringify(users));
  }

  saveProjects(projects: Project[]): void {
    this.projects.set(projects);
    localStorage.setItem('projects', JSON.stringify(projects));
  }

  getProject(id: number): Project | undefined {
    return this.projects().find((project) => project.id === id);
  }

  tasksFor(project: Project): Task[] {
    return readJson<Task[]>(`tasks_${project.id}`, project.tasks ?? []);
  }

  columnsFor(project: Project): string[] {
    return readJson<string[]>(`columns_${project.id}`, project.columns ?? COLUMNS);
  }

  saveTasks(projectId: number, tasks: Task[]): void {
    localStorage.setItem(`tasks_${projectId}`, JSON.stringify(tasks));
    const current = this.getProject(projectId);
    if (current) this.updateProject(projectId, { tasks, stats: calculateStats(tasks), progress: calculateProgress(tasks) });
  }

  saveColumns(projectId: number, columns: string[]): void {
    localStorage.setItem(`columns_${projectId}`, JSON.stringify(columns));
  }

  updateProject(id: number, changes: Partial<Project>): void {
    this.saveProjects(this.projects().map((project) => project.id === id ? { ...project, ...changes, teamCount: changes.members?.length ?? project.members.length } : project));
  }

  addProject(input: Pick<Project, 'title' | 'description' | 'deadline'>): Project {
    const project: Project = { id: Date.now(), ...input, progress: 0, teamCount: 1, stats: { todo: 0, doing: 0, done: 0 }, members: ['u1'], columns: [...COLUMNS], tasks: [] };
    this.saveProjects([...this.projects(), project]);
    this.saveTasks(project.id, []);
    this.saveColumns(project.id, project.columns);
    return project;
  }

  deleteProject(id: number): void {
    this.saveProjects(this.projects().filter((project) => project.id !== id));
    localStorage.removeItem(`tasks_${id}`);
    localStorage.removeItem(`columns_${id}`);
  }

  updateTask(projectId: number, task: Task): void {
    const project = this.getProject(projectId);
    if (!project) return;
    const tasks = this.tasksFor(project);
    this.saveTasks(projectId, tasks.some((item) => item.id === task.id) ? tasks.map((item) => item.id === task.id ? task : item) : [...tasks, task]);
  }
}

