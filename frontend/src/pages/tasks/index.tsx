import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Plus, Filter, CheckCircle2, Trash2, AlertCircle, ListTodo, Calendar, Loader2, Pencil } from 'lucide-react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/loading';
import { ErrorState } from '../../components/ui/error-state';
import { EmptyState } from '../../components/ui/empty-state';
import { Modal } from '../../components/ui/modal';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Alert } from '../../components/ui/alert';
import { useTodos } from '../../hooks/useTodos';
import { useCategories } from '../../hooks/useCategories';
import { formatDate, formatDateRelative, getErrorMessage } from '../../lib/utils';
import { PRIORITY_LABELS } from '../../constants';
import type { Priority, Todo } from '../../types';

const taskFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z.string().optional(),
  categoryId: z.string().optional(),
});

type TaskForm = z.infer<typeof taskFormSchema>;

export function TasksPage() {
  const [params, setParams] = useState<{ page: number; limit: number; sortOrder?: 'asc' | 'desc'; search?: string; priority?: Priority; completed?: boolean; categoryId?: string }>({ page: 1, limit: 10, sortOrder: 'desc' });
  const [searchInput, setSearchInput] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createError, setCreateError] = useState('');
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editError, setEditError] = useState('');
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null);

  const { todos, pagination, isLoading, error, refetch, updateTodo, deleteTodo, createTodo, isCreating } = useTodos(params);
  const { categories, isLoading: categoriesLoading } = useCategories();

  const createForm = useForm<TaskForm>({ resolver: zodResolver(taskFormSchema), defaultValues: { priority: 'MEDIUM' } });
  const editForm = useForm<TaskForm>({ resolver: zodResolver(taskFormSchema) });

  const handleSearch = () => {
    setParams((p) => ({ ...p, search: searchInput || undefined, page: 1 }));
  };

  const toggleComplete = async (todo: Todo) => {
    try {
      await updateTodo({ id: todo.id, data: { completed: !todo.completed } });
    } catch {}
  };

  const handleDeleteClick = (todo: Todo) => {
    setDeletingTodo(todo);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTodo) return;
    try {
      await deleteTodo(deletingTodo.id);
      setDeletingTodo(null);
    } catch {}
  };

  const openEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setEditError('');
    editForm.reset({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority || 'MEDIUM',
      dueDate: todo.dueDate ? todo.dueDate.split('T')[0] : '',
      categoryId: todo.categoryId || '',
    });
  };

  const closeEdit = () => {
    setEditingTodo(null);
    setEditError('');
    editForm.reset();
  };

  const cleanPayload = (data: TaskForm) => {
    const payload: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== '' && value !== undefined) payload[key] = value;
    }
    return payload;
  };

  const onSubmitCreate = async (data: TaskForm) => {
    setCreateError('');
    try {
      await createTodo(cleanPayload(data) as any);
      createForm.reset();
      setShowCreateModal(false);
    } catch (err: any) {
      setCreateError(getErrorMessage(err, 'Failed to create task'));
    }
  };

  const onSubmitEdit = async (data: TaskForm) => {
    if (!editingTodo) return;
    setEditError('');
    try {
      await updateTodo({ id: editingTodo.id, data: cleanPayload(data) as any });
      closeEdit();
    } catch (err: any) {
      setEditError(getErrorMessage(err, 'Failed to update task'));
    }
  };

  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">My Tasks</h1>
          <p className="text-neutral-400 mt-1">Manage and organize your tasks</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
          <Button size="sm" onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-input)] text-sm text-neutral-100 placeholder-neutral-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={params.priority || ''}
            onChange={(e) => setParams((p) => ({ ...p, priority: (e.target.value || undefined) as Priority | undefined, page: 1 }))}
            className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-neutral-100 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          >
            <option value="">All Priorities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <select
            value={params.completed !== undefined ? String(params.completed) : ''}
            onChange={(e) => setParams((p) => ({ ...p, completed: e.target.value ? e.target.value === 'true' : undefined, page: 1 }))}
            className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-neutral-100 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="false">Active</option>
            <option value="true">Completed</option>
          </select>
          <select
            value={params.categoryId || ''}
            onChange={(e) => setParams((p) => ({ ...p, categoryId: e.target.value || undefined, page: 1 }))}
            className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-neutral-100 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <Card padding="none">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16" />)}
          </div>
        ) : todos.length === 0 ? (
          <EmptyState
            icon={<ListTodo className="h-12 w-12" />}
            title="No tasks found"
            description="Create your first task to get started"
            action={<Button size="sm" onClick={() => setShowCreateModal(true)}><Plus className="h-4 w-4" /> Create Task</Button>}
          />
        ) : (
          <div className="divide-y divide-[var(--border-sidebar)]">
            {todos.map((todo) => (
              <div key={todo.id} className="flex items-center gap-3 p-4 hover:bg-[var(--bg-input)] transition-colors">
                <button
                  onClick={() => toggleComplete(todo)}
                  className={`shrink-0 cursor-pointer ${todo.completed ? 'text-success-400' : 'text-neutral-600 hover:text-success-400'}`}
                  aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
                >
                  <CheckCircle2 className="h-5 w-5" />
                </button>
                <div
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => openEdit(todo)}
                >
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium ${todo.completed ? 'text-neutral-500 line-through' : 'text-neutral-100'}`}>
                      {todo.title}
                    </p>
                    {todo.priority === 'HIGH' && <AlertCircle className="h-3.5 w-3.5 text-error-400" />}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-neutral-500">
                    {todo.dueDate && <span>{formatDateRelative(todo.dueDate)}</span>}
                    {todo.category && <span>· {todo.category.name}</span>}
                    <span>· {formatDate(todo.createdAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Badge size="sm" variant={todo.priority === 'HIGH' ? 'error' : todo.priority === 'MEDIUM' ? 'warning' : 'default'}>
                    {PRIORITY_LABELS[todo.priority]}
                  </Badge>
                  <button onClick={() => openEdit(todo)} className="p-1.5 rounded-lg text-neutral-500 hover:text-primary-400 hover:bg-primary-500/10 cursor-pointer" aria-label="Edit task">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDeleteClick(todo)} className="p-1.5 rounded-lg text-neutral-500 hover:text-error-400 hover:bg-error-500/10 cursor-pointer" aria-label="Delete task">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-neutral-400">
            Showing {(pagination.page - 1) * pagination.limit + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={!pagination.hasPreviousPage} onClick={() => setParams((p) => ({ ...p, page: p.page! - 1 }))}>
              Previous
            </Button>
            <Button variant="secondary" size="sm" disabled={!pagination.hasNextPage} onClick={() => setParams((p) => ({ ...p, page: p.page! + 1 }))}>
              Next
            </Button>
          </div>
        </div>
      )}

      <Modal open={showCreateModal} onClose={() => { createForm.reset(); setCreateError(''); setShowCreateModal(false); }} title="Create Task" description="Add a new task to your list">
        <form onSubmit={createForm.handleSubmit(onSubmitCreate)} className="space-y-4">
          {createError && <Alert variant="error">{createError}</Alert>}
          <Input
            id="c-title"
            label="Title"
            placeholder="What needs to be done?"
            error={createForm.formState.errors.title?.message}
            {...createForm.register('title')}
          />
          <div className="space-y-1.5">
            <label htmlFor="c-description" className="block text-sm font-medium text-neutral-300">Description</label>
            <textarea
              id="c-description"
              rows={3}
              placeholder="Optional details..."
              className="block w-full rounded-lg border border-[var(--border-main)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-neutral-100 placeholder-neutral-500 transition-all duration-150 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none resize-none"
              {...createForm.register('description')}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              id="c-priority"
              label="Priority"
              options={[
                { value: 'MEDIUM', label: 'Medium (Default)' },
                { value: 'LOW', label: 'Low' },
                { value: 'HIGH', label: 'High' },
              ]}
              {...createForm.register('priority')}
            />
            <div className="space-y-1.5">
              <label htmlFor="c-dueDate" className="block text-sm font-medium text-neutral-300">Due Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
                <input
                  id="c-dueDate"
                  type="date"
                  className="block w-full rounded-lg border border-[var(--border-main)] bg-[var(--bg-input)] pl-10 pr-3 py-2.5 text-sm text-neutral-100 transition-all duration-150 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
                  {...createForm.register('dueDate')}
                />
              </div>
            </div>
          </div>
          <Select
            id="c-categoryId"
            label="Category"
            options={[
              { value: '', label: categoriesLoading ? 'Loading...' : 'No category' },
              ...(categoriesLoading ? [] : categories.map((cat) => ({ value: cat.id, label: cat.name }))),
            ]}
            {...createForm.register('categoryId')}
          />
          {categoriesLoading && (
            <p className="text-xs text-neutral-400 flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading categories...
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => { createForm.reset(); setCreateError(''); setShowCreateModal(false); }}>Cancel</Button>
            <Button type="submit" loading={isCreating}>Create Task</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!editingTodo} onClose={closeEdit} title="Edit Task" description="Update task details">
        <form onSubmit={editForm.handleSubmit(onSubmitEdit)} className="space-y-4">
          {editError && <Alert variant="error">{editError}</Alert>}
          <Input
            id="e-title"
            label="Title"
            placeholder="What needs to be done?"
            error={editForm.formState.errors.title?.message}
            {...editForm.register('title')}
          />
          <div className="space-y-1.5">
            <label htmlFor="e-description" className="block text-sm font-medium text-neutral-300">Description</label>
            <textarea
              id="e-description"
              rows={3}
              placeholder="Optional details..."
              className="block w-full rounded-lg border border-[var(--border-main)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-neutral-100 placeholder-neutral-500 transition-all duration-150 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none resize-none"
              {...editForm.register('description')}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              id="e-priority"
              label="Priority"
              options={[
                { value: 'MEDIUM', label: 'Medium' },
                { value: 'LOW', label: 'Low' },
                { value: 'HIGH', label: 'High' },
              ]}
              {...editForm.register('priority')}
            />
            <div className="space-y-1.5">
              <label htmlFor="e-dueDate" className="block text-sm font-medium text-neutral-300">Due Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
                <input
                  id="e-dueDate"
                  type="date"
                  className="block w-full rounded-lg border border-[var(--border-main)] bg-[var(--bg-input)] pl-10 pr-3 py-2.5 text-sm text-neutral-100 transition-all duration-150 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
                  {...editForm.register('dueDate')}
                />
              </div>
            </div>
          </div>
          <Select
            id="e-categoryId"
            label="Category"
            options={[
              { value: '', label: categoriesLoading ? 'Loading...' : 'No category' },
              ...(categoriesLoading ? [] : categories.map((cat) => ({ value: cat.id, label: cat.name }))),
            ]}
            {...editForm.register('categoryId')}
          />
          {categoriesLoading && (
            <p className="text-xs text-neutral-400 flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading categories...
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeEdit}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deletingTodo} onClose={() => setDeletingTodo(null)} title="Delete Task" description="Are you sure you want to delete this task? This action cannot be undone.">
        <div className="space-y-4">
          {deletingTodo && (
            <p className="text-sm text-neutral-300">
              "<strong className="text-neutral-100">{deletingTodo.title}</strong>" will be permanently deleted.
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeletingTodo(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteConfirm}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
