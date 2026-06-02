import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { todoService } from '../services/todo.service';
import type { CreateTodoData, UpdateTodoData, QueryTodoParams } from '../types';

export function useTodos(params?: QueryTodoParams) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['todos', params],
    queryFn: () => todoService.getAll(params),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateTodoData) => todoService.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTodoData }) => todoService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => todoService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => todoService.restore(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  });

  return {
    todos: query.data?.items ?? [],
    pagination: query.data?.meta,
    isLoading: query.isLoading,
    error: query.error,
    createTodo: createMutation.mutateAsync,
    updateTodo: updateMutation.mutateAsync,
    deleteTodo: deleteMutation.mutateAsync,
    restoreTodo: restoreMutation.mutateAsync,
    isCreating: createMutation.isPending,
    refetch: query.refetch,
  };
}
