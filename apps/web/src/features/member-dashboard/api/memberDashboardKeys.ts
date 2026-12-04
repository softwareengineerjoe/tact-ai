export const memberDashboardKeys = {
  all: ['member-dashboard'] as const,
  mine: ['member-dashboard', 'me'] as const,
  detail: (employeeId: string) => [...memberDashboardKeys.all, employeeId] as const,
};
