import { useNavigate } from 'react-router-dom';
import { Plus, ListTodo, CheckCircle2, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/loading';
import { ErrorState } from '../../components/ui/error-state';
import { useTodos } from '../../hooks/useTodos';
import { formatDateRelative } from '../../lib/utils';
import { PRIORITY_LABELS } from '../../constants';

export function DashboardPage() {
  const navigate = useNavigate();
  const { todos: allTodos, isLoading: statsLoading, error: statsError } = useTodos({ limit: 100, sortOrder: 'desc' });
  const { todos, isLoading: todosLoading, error: todosError, refetch: refetchTodos } = useTodos({ limit: 5, sortOrder: 'desc' });

  const completedTodos = allTodos?.filter(t => t.completed).length ?? 0;
  const totalTodos = allTodos?.length ?? 0;
  const pendingTodos = totalTodos - completedTodos;
  const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  if (todosError || statsError) {
    return <ErrorState onRetry={refetchTodos} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">Dashboard</h1>
          <p className="text-neutral-400 mt-1">Overview of your productivity</p>
        </div>
        <Button onClick={() => navigate('/tasks?create=true')}>
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-primary-500/10 text-primary-400">
                <ListTodo className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-neutral-500">Total Tasks</p>
                <p className="text-2xl font-bold text-neutral-100">{totalTodos}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-success-500/10 text-success-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-neutral-500">Completed</p>
                <p className="text-2xl font-bold text-neutral-100">{completedTodos}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-warning-500/10 text-warning-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-neutral-500">Pending</p>
                <p className="text-2xl font-bold text-neutral-100">{pendingTodos}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-primary-500/10 text-primary-400">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-neutral-500">Completion Rate</p>
                <p className="text-2xl font-bold text-neutral-100">{completionRate}%</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-neutral-100">Recent Tasks</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/tasks')}>
            View All <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        {todosLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16" />)}
          </div>
        ) : todos.length === 0 ? (
          <div className="text-center py-8">
            <ListTodo className="h-10 w-10 text-neutral-600 mx-auto mb-2" />
            <p className="text-neutral-400">No tasks yet. Create your first task!</p>
            <Button size="sm" className="mt-3" onClick={() => navigate('/tasks?create=true')}>
              <Plus className="h-4 w-4" /> Create Task
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--bg-input)] transition-colors cursor-pointer"
                onClick={() => navigate('/tasks')}
              >
                <div className={todo.completed ? 'text-success-400' : 'text-neutral-600'}>
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${todo.completed ? 'text-neutral-500 line-through' : 'text-neutral-100'}`}>
                    {todo.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-neutral-400">{formatDateRelative(todo.dueDate)}</span>
                    {todo.category && <span className="text-xs text-neutral-400">· {todo.category.name}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge size="sm" variant={todo.priority === 'HIGH' ? 'error' : todo.priority === 'MEDIUM' ? 'warning' : 'default'}>
                    {PRIORITY_LABELS[todo.priority]}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
