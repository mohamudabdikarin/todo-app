import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Palette, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Modal } from '../../components/ui/modal';
import { Input } from '../../components/ui/input';
import { Skeleton } from '../../components/ui/loading';
import { EmptyState } from '../../components/ui/empty-state';
import { useCategories } from '../../hooks/useCategories';

const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name must be 50 characters or less'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'),
});

type CategoryForm = z.infer<typeof categorySchema>;

const presetColors = [
  '#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#84cc16',
];

export function CategoriesPage() {
  const { categories, isLoading, createCategory, updateCategory, deleteCategory } = useCategories();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<{ id: string; name: string; color: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', color: '#6366f1' },
  });

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', color: '#6366f1' });
    setModalOpen(true);
  };

  const openEdit = (cat: { id: string; name: string; color: string }) => {
    setEditing(cat);
    reset({ name: cat.name, color: cat.color });
    setModalOpen(true);
  };

  const handleSave = async (data: CategoryForm) => {
    setSaving(true);
    try {
      if (editing) {
        await updateCategory({ id: editing.id, data });
        toast('Category updated', { type: 'success' });
      } else {
        await createCategory(data);
        toast('Category created', { type: 'success' });
      }
      setModalOpen(false);
    } catch {
      toast('Failed to save category', { type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const currentColor = watch('color');

  const handleDelete = async (id: string) => {
    if (confirm('Delete this category? Tasks will be uncategorized.')) {
      try {
        await deleteCategory(id);
        toast('Category deleted', { type: 'success' });
      } catch {
        toast('Failed to delete category', { type: 'error' });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">Categories</h1>
          <p className="text-neutral-400 mt-1">Organize your tasks with categories</p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<Palette className="h-12 w-12" />}
          title="No categories"
          description="Create categories to organize your tasks"
          action={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> Add Category</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Card key={cat.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                  <div>
                    <p className="font-medium text-neutral-100">{cat.name}</p>
                    <p className="text-xs text-neutral-400">{cat._count?.todos || 0} tasks</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-200 hover:bg-[var(--bg-hover)] cursor-pointer" aria-label="Edit category">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(cat.id)} className="p-1.5 rounded-lg text-neutral-500 hover:text-error-400 hover:bg-error-500/10 cursor-pointer" aria-label="Delete category">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Create Category'}
      >
        <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
          <Input
            id="categoryName"
            label="Category Name"
            placeholder="e.g. Work, Personal, Health"
            error={errors.name?.message}
            {...register('name')}
          />
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Color</label>
            <div className="flex flex-wrap gap-2">
              {presetColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue('color', c, { shouldValidate: true })}
                  className={`w-8 h-8 rounded-full transition-all cursor-pointer ${c === currentColor ? 'ring-2 ring-offset-2 ring-primary-500 ring-offset-[var(--bg-card)] scale-110' : 'hover:scale-110'}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
            {errors.color && <p className="text-xs text-error-500 mt-1">{errors.color.message}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button className="flex-1" type="submit" loading={saving}>
              {editing ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
