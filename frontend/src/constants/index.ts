export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
export const APP_NAME = 'TaskFlow';
export const APP_TAGLINE = 'Enterprise Task Management';

export const PRIORITY_COLORS = {
  LOW: '#10b981',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
} as const;

export const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
} as const;

export const DEFAULT_PAGE_SIZE = 10;

export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/',
  TASKS: '/tasks',
  CATEGORIES: '/categories',
} as const;
