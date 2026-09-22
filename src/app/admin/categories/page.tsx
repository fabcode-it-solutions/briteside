'use client';

import { useState, useCallback, useMemo } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { ConfirmActionDialog, useConfirmDialog } from '@/components/admin/ConfirmActionDialog';
import { useAdminCategories } from '@/hooks/admin/useAdminCategories';
import type { Category, CreateCategoryBody, UpdateCategoryBody } from '@/types/admin';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';

export default function AdminCategoriesPage() {
  const { categories, loading, createCategory, updateCategory, deleteCategory } =
    useAdminCategories();

  const deleteDialog = useConfirmDialog();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CreateCategoryBody>({
    name: '',
    description: '',
    emoji: '',
  });
  const [saving, setSaving] = useState(false);

  const handleAdd = useCallback(() => {
    setEditingCategory(null);
    setFormData({ name: '', description: '', emoji: '' });
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description ?? '',
      emoji: category.emoji ?? '',
    });
    setFormOpen(true);
  }, []);

  const handleDeleteClick = useCallback(
    (id: string) => {
      setSelectedId(id);
      deleteDialog.trigger();
    },
    [deleteDialog]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!selectedId) return false;
    const result = await deleteCategory(selectedId);
    if (result) {
      toast.success('Category Deleted', 'The category has been removed.');
    } else {
      toast.error('Delete Failed', 'Could not delete the category.');
    }
    return result;
  }, [selectedId, deleteCategory, toast]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.name.trim()) return;
      setSaving(true);
      const body = {
        name: formData.name.trim(),
        description: formData.description || undefined,
        emoji: formData.emoji || undefined,
      };

      const result = editingCategory
        ? await updateCategory(editingCategory.id, body)
        : await createCategory(body);

      setSaving(false);
      if (result) {
        setFormOpen(false);
        setEditingCategory(null);
        toast.success(
          editingCategory ? 'Category Updated' : 'Category Created',
          editingCategory ? 'Category has been updated.' : 'New category has been created.'
        );
      } else {
        toast.error('Save Failed', 'Could not save the category.');
      }
    },
    [formData, editingCategory, createCategory, updateCategory]
  );

  const columns: Column<Category>[] = useMemo(
    () => [
      {
        key: 'emoji',
        header: '',
        className: 'w-12',
        render: cat => <span className="text-lg">{cat.emoji ?? '📁'}</span>,
      },
      {
        key: 'name',
        header: 'Name',
        render: cat => <span className="font-medium">{cat.name}</span>,
      },
      {
        key: 'description',
        header: 'Description',
        render: cat => (
          <p className="max-w-sm truncate text-sm text-muted-foreground">
            {cat.description ?? 'No description'}
          </p>
        ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-24',
        render: cat => (
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleEdit(cat)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              title="Edit"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleDeleteClick(cat.id)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [handleEdit, handleDeleteClick]
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Categories" description="Manage event and group categories">
        <button
          onClick={handleAdd}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </AdminPageHeader>

      <AdminDataTable
        columns={columns}
        data={categories}
        keyExtractor={cat => cat.id}
        loading={loading}
        emptyMessage="No categories found."
      />

      {/* Category Form Dialog */}
      {formOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="w-full max-w-md rounded-lg border bg-background p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">
              {editingCategory ? 'Edit Category' : 'Add Category'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="cat-name" className="text-sm font-medium">
                  Name *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="cat-desc" className="text-sm font-medium">
                  Description
                </label>
                <textarea
                  id="cat-desc"
                  value={formData.description ?? ''}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  rows={3}
                />
              </div>
              <div>
                <label htmlFor="cat-emoji" className="text-sm font-medium">
                  Emoji
                </label>
                <input
                  id="cat-emoji"
                  type="text"
                  value={formData.emoji ?? ''}
                  onChange={e => setFormData(prev => ({ ...prev, emoji: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  maxLength={4}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-md border border-input px-4 py-2 text-sm hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !formData.name.trim()}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingCategory ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmActionDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete Category"
        description="Are you sure you want to delete this category? This action cannot be undone."
        actionLabel="Delete"
        variant="destructive"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
