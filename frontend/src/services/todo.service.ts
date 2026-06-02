import api from './api';
import type { Todo, PaginatedResponse, CreateTodoData, UpdateTodoData, QueryTodoParams } from '../types';

export const todoService = {
  async getAll(params?: QueryTodoParams): Promise<PaginatedResponse<Todo>> {
    const response = await api.get('/todos', { params });
    return response.data.data;
  },

  async getById(id: string): Promise<Todo> {
    const response = await api.get(`/todos/${id}`);
    return response.data.data;
  },

  async create(data: CreateTodoData): Promise<Todo> {
    const response = await api.post('/todos', data);
    return response.data.data;
  },

  async update(id: string, data: UpdateTodoData): Promise<Todo> {
    const response = await api.patch(`/todos/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/todos/${id}`);
  },

  async restore(id: string): Promise<Todo> {
    const response = await api.post(`/todos/${id}/restore`);
    return response.data.data;
  },

  async bulkAction(ids: string[], data: { completed?: boolean; priority?: string }): Promise<void> {
    await api.post('/todos/bulk/action', { ids, ...data });
  },

  async bulkDelete(ids: string[]): Promise<void> {
    await api.post('/todos/bulk/delete', ids);
  },

  async getDeleted(): Promise<Todo[]> {
    const response = await api.get('/todos/deleted');
    return response.data.data;
  },
};
