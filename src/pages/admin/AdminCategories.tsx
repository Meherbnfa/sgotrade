import { CheckCircle2, Edit3, FolderTree, Plus, Trash2, X } from 'lucide-react';
import React, { useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { SafeImage } from '../../components/common/SafeImage';
import { useApp } from '../../context/AppContext';
import type { Category } from '../../types/catalog';

export function AdminCategories() {
  const { adminData, adminToken, refreshAdminData, refreshCatalog, adminNotice, setAdminNotice, broadcastCatalogSync } = useApp();

  const [editing, setEditing] = useState<Category | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const categories = adminData?.categories || [];
  const products = adminData?.products || [];

  const productCountByCat = new Map<string, number>();
  for (const p of products) {
    productCountByCat.set(p.categoryId, (productCountByCat.get(p.categoryId) || 0) + 1);
  }

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setImageUrl(cat.imageUrl);
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setError(null);
    setSaving(true);
    try {
      const url = editing ? `/api/admin/categories/${editing.id}` : '/api/admin/categories';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ name, description, imageUrl }),
      });
      const json = (await res.json()) as { error?: string; category?: { name?: string } };
      if (!res.ok) throw new Error(json.error || 'Failed to save category.');
      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setModalOpen(false);
      setAdminNotice(`Category "${json.category?.name || name}" saved to database.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!adminToken) return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Unable to delete category.');
      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setAdminNotice(`Category "${cat.name}" deleted from database.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  return (
    <AdminLayout
      breadcrumb="Catalog / Categories"
      title="Categories"
      subtitle="Organize your export range and storefront category medallions"
      headerAction={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-xs font-bold hover:brightness-105 transition-all"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Category</span>
        </button>
      }
    >
      <div className="bg-white border border-[#EAE2D3] rounded-xl px-5 py-4 flex flex-wrap items-center gap-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#F6F1E7] border border-[#EAE2D3] flex items-center justify-center shrink-0">
            <FolderTree className="w-4 h-4 text-[#A67C35]" aria-hidden="true" />
          </div>
          <div>
            <div className="text-lg font-display font-bold text-[#0B2240] tabular-nums">
              {categories.length}
            </div>
            <div className="text-xs text-slate-500">Total Categories</div>
          </div>
        </div>
        <div className="text-xs text-slate-500">
          Categories assigned to active products are protected against accidental deletion.
        </div>
      </div>

      {adminNotice && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>{adminNotice}</span>
          </span>
          <button
            type="button"
            aria-label="Dismiss notice"
            onClick={() => setAdminNotice(null)}
            className="text-emerald-700 hover:text-emerald-950 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white border border-[#EAE2D3] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F6F1E7] border-b border-[#EAE2D3] text-xs font-semibold text-[#0B2240]">
                <th className="py-3 px-4">Image</th>
                <th className="py-3 px-4">Category Name</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-center">Assigned Products</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {categories.map((cat) => {
                const count = productCountByCat.get(cat.id) || 0;
                return (
                  <tr key={cat.id} className="hover:bg-[#FBF9F4] transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-12 h-10 rounded-lg overflow-hidden border border-[#EAE2D3] bg-[#FBF9F4]">
                        <SafeImage
                          src={cat.imageUrl}
                          alt={cat.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0B2240]">{cat.name}</td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-md">
                      {cat.description || '—'}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs font-semibold text-[#0B2240] tabular-nums">
                      {count}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit ${cat.name}`}
                          onClick={() => openEdit(cat)}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#0B2240] hover:bg-[#F6F1E7]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => void handleDelete(cat)}
                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-modal-title"
          className="fixed inset-0 z-50 bg-[#081B33]/60 flex items-center justify-center p-4"
        >
          <div className="bg-[#FBF9F4] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#EAE2D3] space-y-5">
            <h2 id="cat-modal-title" className="font-display text-lg font-bold text-[#0B2240]">
              {editing ? `Edit Category: ${editing.name}` : 'Create New Category'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="cat-name" className="block text-xs font-semibold text-[#0B2240] mb-1">
                  Category Name *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                />
              </div>

              <div>
                <label htmlFor="cat-desc" className="block text-xs font-semibold text-[#0B2240] mb-1">
                  Description
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="cat-img" className="text-xs font-semibold text-[#0B2240]">
                    Category Image
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="text-xs font-semibold text-[#A67C35] hover:text-[#0B2240]"
                  >
                    Choose / Upload
                  </button>
                </div>
                <input
                  id="cat-img"
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/uploads/... or /src/assets/..."
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#081B33] text-white text-xs font-semibold hover:bg-[#15345B]"
                >
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => setImageUrl(url)}
        title="Select Category Image"
      />
    </AdminLayout>
  );
}
