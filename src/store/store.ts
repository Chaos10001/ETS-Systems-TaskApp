import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, TaskStatus, Priority, FilterOptions, TaskFormData } from '../type/index';

interface TaskStore {
  tasks: Task[];
  filter: FilterOptions;
  activeTab: TaskStatus;
  isLoading: boolean;
  
  // Actions
  addTask: (taskData: TaskFormData) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  setFilter: (filter: Partial<FilterOptions>) => void;
  setActiveTab: (tab: TaskStatus) => void;
  clearFilter: () => void;
  
  // Getters
  getFilteredTasks: () => Task[];
  getTaskCounts: () => { ongoing: number; completed: number; cancelled: number; total: number };
  getTasksByPriority: (priority: Priority) => Task[];
  getOverdueTasks: () => Task[];
  getTodayTasks: () => Task[];
  getUpcomingTasks: () => Task[];
  getRecentTasks: () => Task[];
}

const generateId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Complete Project Documentation',
    description: 'Finalize the project documentation including API specs, user guides, and deployment instructions for the Q4 release.',
    status: 'ongoing',
    priority: 'high',
    category: 'Work',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Weekly Grocery Shopping',
    description: 'Buy fresh vegetables, dairy products, proteins, and household essentials. Check pantry inventory first.',
    status: 'ongoing',
    priority: 'medium',
    category: 'Personal',
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    title: 'Morning Workout Routine',
    description: 'Complete 45-minute HIIT workout including warm-up, main exercises, and cool-down stretching.',
    status: 'completed',
    priority: 'medium',
    category: 'Health',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    title: 'Review Monthly Budget',
    description: 'Analyze spending patterns, update budget categories, and plan savings strategy for next month.',
    status: 'completed',
    priority: 'high',
    category: 'Finance',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '6',
    title: 'Plan Weekend Trip',
    description: 'Research and book accommodation for weekend getaway to the mountains. Check weather and pack accordingly.',
    status: 'cancelled',
    priority: 'low',
    category: 'Personal',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: initialTasks,
      filter: {
        search: '',
        sortBy: 'dueDate',
        sortOrder: 'asc',
      },
      activeTab: 'ongoing',
      isLoading: false,

      addTask: (taskData: TaskFormData) => {
        const newTask: Task = {
          id: generateId(),
          ...taskData,
          status: 'ongoing',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          tasks: [newTask, ...state.tasks],
        }));
      },

      updateTask: (taskId: string, updates: Partial<Task>) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? { ...task, ...updates, updatedAt: new Date().toISOString() }
              : task
          ),
        }));
      },

      updateTaskStatus: (taskId: string, status: TaskStatus) => {
        const now = new Date().toISOString();
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  status,
                  updatedAt: now,
                  completedAt: status === 'completed' ? now : task.completedAt,
                }
              : task
          ),
        }));
      },

      deleteTask: (taskId: string) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== taskId),
        }));
      },

      setFilter: (newFilter: Partial<FilterOptions>) => {
        set((state) => ({
          filter: { ...state.filter, ...newFilter },
        }));
      },

      setActiveTab: (tab: TaskStatus) => {
        set({ activeTab: tab });
      },

      clearFilter: () => {
        set((state) => ({
          filter: { 
            search: '',
            sortBy: state.filter.sortBy,
            sortOrder: state.filter.sortOrder,
          },
        }));
      },

      getFilteredTasks: () => {
        const { tasks, filter, activeTab } = get();
        let filteredTasks = tasks.filter((task) => task.status === activeTab);

        // Apply search filter
        if (filter.search) {
          const searchLower = filter.search.toLowerCase();
          filteredTasks = filteredTasks.filter(
            (task) =>
              task.title.toLowerCase().includes(searchLower) ||
              task.description.toLowerCase().includes(searchLower) ||
              task.category.toLowerCase().includes(searchLower)
          );
        }

        // Apply priority filter
        if (filter.priority) {
          filteredTasks = filteredTasks.filter(
            (task) => task.priority === filter.priority
          );
        }

        // Apply category filter
        if (filter.category) {
          filteredTasks = filteredTasks.filter(
            (task) => task.category === filter.category
          );
        }

        // Apply sorting
        filteredTasks.sort((a, b) => {
          const { sortBy = 'dueDate', sortOrder = 'asc' } = filter;
          
          let aValue: any, bValue: any;
          
          switch (sortBy) {
            case 'priority':
              const priorityOrder = { high: 3, medium: 2, low: 1 };
              aValue = priorityOrder[a.priority];
              bValue = priorityOrder[b.priority];
              break;
            case 'dueDate':
              aValue = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
              bValue = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
              break;
            case 'createdAt':
              aValue = new Date(a.createdAt).getTime();
              bValue = new Date(b.createdAt).getTime();
              break;
            default:
              aValue = new Date(a.createdAt).getTime();
              bValue = new Date(b.createdAt).getTime();
          }
          
          if (sortOrder === 'desc') {
            return bValue - aValue;
          }
          return aValue - bValue;
        });

        return filteredTasks;
      },

      getTaskCounts: () => {
        const { tasks } = get();
        return {
          ongoing: tasks.filter((task) => task.status === 'ongoing').length,
          completed: tasks.filter((task) => task.status === 'completed').length,
          cancelled: tasks.filter((task) => task.status === 'cancelled').length,
          total: tasks.length,
        };
      },

      getTasksByPriority: (priority: Priority) => {
        const { tasks } = get();
        return tasks.filter(
          (task) => task.priority === priority && task.status === 'ongoing'
        );
      },

      getOverdueTasks: () => {
        const { tasks } = get();
        const now = new Date();
        return tasks.filter(
          (task) =>
            task.status === 'ongoing' &&
            task.dueDate &&
            new Date(task.dueDate) < now
        );
      },

      getTodayTasks: () => {
        const { tasks } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        return tasks.filter(
          (task) =>
            task.status === 'ongoing' &&
            task.dueDate &&
            new Date(task.dueDate) >= today &&
            new Date(task.dueDate) < tomorrow
        );
      },

      getUpcomingTasks: () => {
        const { tasks } = get();
        const now = new Date();
        const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        return tasks.filter(
          (task) =>
            task.status === 'ongoing' &&
            task.dueDate &&
            new Date(task.dueDate) > now &&
            new Date(task.dueDate) <= weekFromNow
        );
      },

      getRecentTasks: () => {
        const { tasks } = get();
        return tasks
          .filter((task) => task.status === 'completed')
          .sort((a, b) => new Date(b.completedAt || b.updatedAt).getTime() - new Date(a.completedAt || a.updatedAt).getTime())
          .slice(0, 5);
      },
    }),
    {
      name: 'task-management-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        filter: state.filter,
        activeTab: state.activeTab,
      }),
    }
  )
);