// Runtime validation coverage for project data, local persistence, and completion summaries.
import { beforeEach, describe, expect, it } from 'vitest';
import { calculateProgress, calculateStats, ProjectStoreService } from '../src/app/core/services/project-store.service';
import { filterAndSortProjects } from '../src/app/models/project-filters';
import { ProjectFilters, SortConfig, Task } from '../src/app/models/entities';

const sampleTasks: Task[] = [
  { id: 1, title: 'Done task', status: 'Done', priority: 'High', tag: 'QA', assignee: 'Alex', deadline: '2026-12-30', description: '', comments: [] },
  { id: 2, title: 'Open task', status: 'To Do', priority: 'Low', tag: 'Docs', assignee: 'Sarah', deadline: '2026-12-31', description: '', comments: [] },
];
const defaultFilters: ProjectFilters = { progressMin: 0, progressMax: 100, selectedPeople: [], deadlineMin: 0, deadlineMax: 180, showOverdue: true };
const defaultSort: SortConfig = { key: 'deadline', direction: 'asc' };

describe('Project data behavior', () => {
  beforeEach(() => localStorage.clear());

  it('calculates status totals and completion percentage', () => {
    expect(calculateStats(sampleTasks)).toEqual({ todo: 1, doing: 0, done: 1 });
    expect(calculateProgress(sampleTasks)).toBe(50);
    expect(calculateProgress([])).toBe(0);
  });

  it('preserves task and project localStorage keys when updating tasks', () => {
    const store = new ProjectStoreService();
    const project = store.projects()[0];
    store.saveTasks(project.id, sampleTasks);
    expect(localStorage.getItem(`tasks_${project.id}`)).toContain('Done task');
    expect(JSON.parse(localStorage.getItem('projects') ?? '[]')[0].stats).toEqual({ todo: 1, doing: 0, done: 1 });
    expect(localStorage.getItem('dataVersion')).toBe('2026-12-21-v1');
  });

  it('persists users, custom columns, and newly created project data under the legacy keys', () => {
    const store = new ProjectStoreService();
    const project = store.projects()[0];
    store.saveUsers([{ id: 'u1', name: 'Alex', role: 'Admin' }]);
    store.saveColumns(project.id, ['Backlog', 'Done']);
    const created = store.addProject({ title: 'IHM demo', description: 'Project for class', deadline: '2027-01-30' });
    expect(JSON.parse(localStorage.getItem('users') ?? '[]')[0].id).toBe('u1');
    expect(store.columnsFor(project)).toEqual(['Backlog', 'Done']);
    expect(localStorage.getItem(`tasks_${created.id}`)).toBe('[]');
    expect(JSON.parse(localStorage.getItem(`columns_${created.id}`) ?? '[]')).toEqual(['To Do', 'In Progress', 'Done']);
  });

  it('removes the persisted ryry project', () => {
    localStorage.setItem('dataVersion', '2026-12-21-v1');
    localStorage.setItem('projects', JSON.stringify([
      { id: 1, title: 'Keep me', description: '', deadline: '2027-01-01', members: ['u1'], columns: [], tasks: [], progress: 0, teamCount: 1, stats: { todo: 0, doing: 0, done: 0 } },
      { id: 2, title: 'ryry', description: '', deadline: '2027-01-01', members: ['u1'], columns: [], tasks: [], progress: 0, teamCount: 1, stats: { todo: 0, doing: 0, done: 0 } },
    ]));

    const store = new ProjectStoreService();

    expect(store.projects().map((project) => project.title)).toEqual(['Keep me']);
    expect(JSON.parse(localStorage.getItem('projects') ?? '[]').map((project: { title: string }) => project.title)).toEqual(['Keep me']);
  });

  it('applies search, progress, member, deadline, overdue, and sort criteria', () => {
    const store = new ProjectStoreService();
    const projects = store.projects();
    const focused = filterAndSortProjects(projects, '', {
      ...defaultFilters,
      progressMin: 50,
      selectedPeople: ['u2'],
      deadlineMax: 30,
      showOverdue: false,
    }, defaultSort, new Date('2026-12-21T12:00:00'));
    expect(focused.map((project) => project.title)).toEqual(['Fitness Mobile App']);
    const searched = filterAndSortProjects(projects, 'customer', defaultFilters, { key: 'title', direction: 'desc' });
    expect(searched.map((project) => project.title)).toEqual(['Customer Analytics Platform']);
  });
});
