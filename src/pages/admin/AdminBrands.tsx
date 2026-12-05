import { Award, CheckCircle2, Edit3, Plus, Trash2, X } from 'lucide-react';
import React, { useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { SafeImage } from '../../components/common/SafeImage';
import { useApp } from '../../context/AppContext';
import type { Brand } from '../../types/catalog';

export function AdminBrands() {
  const { adminData, adminToken, refreshAdminData, refreshCatalog, adminNotice, setAdminNotice, broadcastCatalogSync } = useApp();

  const [editing, setEditing] = useState<Brand | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [featured, setFeatured] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const brands = adminData?.brands || [];
  const products = adminData?.products || [];

  const countByBrand = new Map<string, number>();
  for (const p of products) {
    if (p.brandId) {
      countByBrand.set(p.brandId, (countByBrand.get(p.brandId) || 0) + 1);
    }
  }

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setLogoUrl('');
    setFeatured(true);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setName(brand.name);
    setDescription(brand.description);
    setLogoUrl(brand.logoUrl);
    setFeatured(brand.featured);
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setError(null);
    setSaving(true);
    try {
      const url = editing ? `/api/admin/brands/${editing.id}` : '/api/admin/brands';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ name, description, logoUrl, featured }),
      });
      const json = (await res.json()) as { error?: string; brand?: { name?: string } };
      if (!res.ok) throw new Error(json.error || 'Failed to save brand.');
      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setModalOpen(false);
      setAdminNotice(`Brand "${json.brand?.name || name}" saved to database.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save brand.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (brand: Brand) => {
    if (!adminToken) return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/brands/${brand.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Unable to delete brand.');
      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setAdminNotice(`Brand "${brand.name}" deleted from database.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete brand.');
    }
  };

  return (
    <AdminLayout
      breadcrumb="Catalog / Brands"
      title="Brands"
      subtitle="Manage commercialized brands and export partner trademarks"
      headerAction={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-xs font-bold hover:brightness-105 transition-all"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Brand</span>
        </button>
      }
    >
      <div className="bg-white border border-[#EAE2D3] rounded-xl px-5 py-4 flex flex-wrap items-center gap-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#F6F1E7] border border-[#EAE2D3] flex items-center justify-center shrink-0">
            <Award className="w-4 h-4 text-[#A67C35]" aria-hidden="true" />
          </div>
          <div>
            <div className="text-lg font-display font-bold text-[#0B2240] tabular-nums">
              {brands.length}
            </div>
            <div className="text-xs text-slate-500">Commercialized Brands</div>
          </div>
        </div>
        <div className="text-xs text-slate-500">
          Updates to brand names, descriptions, and logos sync directly to the public Brand
          Showcase and Catalog filters.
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
                <th className="py-3 px-4">Logo</th>
                <th className="py-3 px-4">Brand Name</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-center">Products</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {brands.map((brand) => {
                const count = countByBrand.get(brand.id) || 0;
                return (
                  <tr key={brand.id} className="hover:bg-[#FBF9F4] transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#EAE2D3] bg-white">
                        <SafeImage
                          src={brand.logoUrl}
                          alt={brand.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0B2240]">{brand.name}</td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-lg">
                      {brand.description || '—'}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs font-semibold text-[#0B2240] tabular-nums">
                      {count}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit ${brand.name}`}
                          onClick={() => openEdit(brand)}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#0B2240] hover:bg-[#F6F1E7]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${brand.name}`}
                          onClick={() => void handleDelete(brand)}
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
          aria-labelledby="brand-modal-title"
          className="fixed inset-0 z-50 bg-[#081B33]/60 flex items-center justify-center p-4"
        >
          <div className="bg-[#FBF9F4] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#EAE2D3] space-y-5">
            <h2 id="brand-modal-title" className="font-display text-lg font-bold text-[#0B2240]">
              {editing ? `Edit Brand: ${editing.name}` : 'Create New Brand'}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="brand-name" className="block text-xs font-semibold text-[#0B2240] mb-1">
                  Brand Name *
                </label>
                <input
                  id="brand-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                />
              </div>

              <div>
                <label htmlFor="brand-desc" className="block text-xs font-semibold text-[#0B2240] mb-1">
                  Brand Description
                </label>
                <textarea
                  id="brand-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="brand-logo" className="text-xs font-semibold text-[#0B2240]">
                    Brand Logo / Visual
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
                  id="brand-logo"
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="/uploads/... or /assets/..."
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#EAE2D3] rounded-lg focus:outline-none focus:border-[#0B2240]"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold text-[#0B2240]">Featured Brand</span>
                <button
                  type="button"
                  onClick={() => setFeatured((v) => !v)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    featured ? 'bg-[#CFA355] text-[#081B33]' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {featured ? 'Yes' : 'No'}
                </button>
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
                  {saving ? 'Saving...' : 'Save Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => setLogoUrl(url)}
        title="Select Brand Logo"
      />
    </AdminLayout>
  );
}
