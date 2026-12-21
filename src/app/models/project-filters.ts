import { Project, ProjectFilters, SortConfig } from './entities';

export function filterAndSortProjects(
  projects: Project[],
  searchTerm: string,
  filters: ProjectFilters,
  sort: SortConfig,
  now = new Date(),
): Project[] {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const visible = projects.filter((project) => {
    if (!project.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (project.progress < filters.progressMin || project.progress > filters.progressMax) return false;
    if (filters.selectedPeople.length && !project.members.some((id) => filters.selectedPeople.includes(id))) return false;
    const deadline = new Date(project.deadline);
    deadline.setHours(0, 0, 0, 0);
    const daysUntilDeadline = Math.ceil((deadline.getTime() - today.getTime()) / 86400000);
    return daysUntilDeadline < 0
      ? filters.showOverdue
      : daysUntilDeadline >= filters.deadlineMin && daysUntilDeadline <= filters.deadlineMax;
  });

  return visible.sort((left, right) => {
    const leftValue = sort.key === 'deadline'
      ? new Date(left.deadline).getTime()
      : sort.key === 'title' ? left.title.toLowerCase() : left.progress;
    const rightValue = sort.key === 'deadline'
      ? new Date(right.deadline).getTime()
      : sort.key === 'title' ? right.title.toLowerCase() : right.progress;
    const comparison = leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
    return sort.direction === 'asc' ? comparison : -comparison;
  });
}
