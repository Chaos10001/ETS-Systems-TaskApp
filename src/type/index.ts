export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  category: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type TaskStatus = 'ongoing' | 'completed' | 'cancelled';
export type Priority = 'low' | 'medium' | 'high';

export interface TaskCounts {
  ongoing: number;
  completed: number;
  cancelled: number;
  total: number;
}

export interface FilterOptions {
  search: string;
  priority?: Priority;
  category?: string;
  sortBy?: 'dueDate' | 'priority' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface TaskFormData {
  title: string;
  description: string;
  priority: Priority;
  category: string;
  dueDate?: string;
}

export interface DashboardCardProps {
  title: string;
  count: number;
  icon: string;
  colors: string[];
  isActive: boolean;
  onPress: () => void;
  size: 'large' | 'small';
  subtitle?: string;
}

export const CATEGORIES = [
  { value: 'Work', icon: 'briefcase-outline', color: '#6366f1' },
  { value: 'Personal', icon: 'person-outline', color: '#8b5cf6' },
  { value: 'Learning', icon: 'library-outline', color: '#06b6d4' },
  { value: 'Health', icon: 'fitness-outline', color: '#10b981' },
  { value: 'Finance', icon: 'card-outline', color: '#f59e0b' },
  { value: 'Shopping', icon: 'bag-outline', color: '#ec4899' },
  { value: 'Other', icon: 'bookmark-outline', color: '#6b7280' },
];

export const PRIORITIES = [
  { value: 'low' as Priority, label: 'Low', color: '#10b981', icon: 'chevron-down' },
  { value: 'medium' as Priority, label: 'Medium', color: '#f59e0b', icon: 'remove' },
  { value: 'high' as Priority, label: 'High', color: '#ef4444', icon: 'chevron-up' },
];