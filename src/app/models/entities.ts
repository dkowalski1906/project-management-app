export type TaskStatus = 'To Do' | 'In Progress' | 'Done' | string;
export type Priority = 'High' | 'Medium' | 'Low' | string;
export type SortKey = 'deadline' | 'title' | 'progress';
export type SortDirection = 'asc' | 'desc';

export interface User {
  id: string;
  name: string;
  role: string;
}

export interface Comment {
  id: number;
  user: string;
  text: string;
  date: string;
}

export interface Task {
  id: number | null;
  title: string;
  status: TaskStatus;
  priority: Priority;
  tag: string;
  assignee: string;
  deadline: string;
  description: string;
  comments: Comment[];
  creator?: string;
  projectTitle?: string;
  projectId?: number;
}

export interface ProjectStats {
  todo: number;
  doing: number;
  done: number;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  deadline: string;
  members: string[];
  columns: string[];
  tasks: Task[];
  progress: number;
  teamCount: number;
  stats: ProjectStats;
}

export interface ProjectFilters {
  progressMin: number;
  progressMax: number;
  selectedPeople: string[];
  deadlineMin: number;
  deadlineMax: number;
  showOverdue: boolean;
}

export interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'info';
  action?: ToastAction;
}
