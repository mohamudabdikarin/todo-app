export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  avatar: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export const Priority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const;

export type Priority = (typeof Priority)[keyof typeof Priority];

export interface Category {
  id: string;
  name: string;
  color: string;
  userId: string;
  createdAt: string;
  _count?: { todos: number };
}

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  deletedAt: string | null;
  categoryId: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
  category?: Pick<Category, 'id' | 'name' | 'color'> | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface CreateTodoData {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: string;
  categoryId?: string;
}

export interface UpdateTodoData {
  title?: string;
  description?: string;
  priority?: Priority;
  completed?: boolean;
  dueDate?: string;
  categoryId?: string;
}

export interface QueryTodoParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  priority?: Priority;
  completed?: boolean;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
}

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface CreateCategoryData {
  name: string;
  color?: string;
}
