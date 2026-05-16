export const queryKeys = {
  me: ['me'] as const,
  dashboard: ['dashboard'] as const,
  campaigns: {
    all: ['campaigns'] as const,
    detail: (id: string) => ['campaigns', id] as const,
  },
  memberTasks: {
    list: (mineOnly: boolean) => ['member-tasks', { mineOnly }] as const,
  },
  members: {
    approved: ['members', 'approved'] as const,
    pending: ['members', 'pending'] as const,
  },
  notifications: ['notifications'] as const,
  cases: {
    all: ['cases'] as const,
    detail: (id: string) => ['cases', id] as const,
  },
  donations: ['donations'] as const,
  bloodDonors: ['blood-donors'] as const,
} as const
