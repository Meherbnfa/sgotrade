import {
  CheckCircle2,
  CheckSquare,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FolderTree,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { SafeImage } from '../../components/common/SafeImage';
import { useApp } from '../../context/AppContext';
import type { Product } from '../../types/catalog';
import { filterAndPaginateProducts } from '../../utils/catalogLogic';

export function AdminProducts() {
  const {
    adminData,
    adminToken,
    navigate,
    searchParams,
    refreshAdminData,
    refreshCatalog,
    adminNotice,
    setAdminNotice,
    broadcastCatalogSync,
  } = useApp();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'hidden'>('all');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<Product | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) setSearch(qParam);
  }, [searchParams]);

  const products = adminData?.products || [];
  const categories = adminData?.categories || [];
  const brands = adminData?.brands || [];
  const metrics = adminData?.metrics;

  const categoryById = new Map(categories.map((c) => [c.id, c.name]));
  const brandById = new Map(brands.map((b) => [b.id, b.name]));

  const filtered = filterAndPaginateProducts(products, {
    search,
    categoryId,
    brandId,
    status: statusFilter,
    page: 1,
    pageSize: 200,
  }).items;

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length && filtered.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleExportCsv = () => {
    const escapeCsv = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const headers = ['ID', 'Name', 'SKU', 'Brand', 'Category', 'Origin', 'Weight', 'Status'];
    const rows = filtered.map((p) =>
      [
        String(p.id),
        escapeCsv(p.name),
        escapeCsv(p.reference),
        escapeCsv(p.brandId ? brandById.get(p.brandId) || '' : ''),
        escapeCsv(categoryById.get(p.categoryId) || ''),
        escapeCsv(p.originCountry),
        escapeCsv(p.weightOrVolume),
        p.status,
      ].join(','),
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sterling-products-catalog.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadBackup = async () => {
    if (!adminToken) return;
    setActionError(null);
    try {
      const res = await fetch('/api/admin/backup', {
        headers: { Authorization: `Bearer ${adminToken}` },
        cache: 'no-store',
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        throw new Error(json.error || 'Failed to export catalog backup.');
      }
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sgo-catalog-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setAdminNotice('Catalog JSON backup exported successfully.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to export backup.');
    }
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !adminToken) return;
    setActionError(null);
    setRestoringBackup(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const res = await fetch('/api/admin/backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(parsed),
      });
      const json = (await res.json()) as {
        error?: string;
        productsCount?: number;
        categoriesCount?: number;
      };
      if (!res.ok) {
        throw new Error(json.error || 'Failed to restore catalog backup.');
      }
      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setAdminNotice(
        `Catalog backup restored and saved (${json.productsCount ?? 0} products, ${json.categoriesCount ?? 0} categories).`,
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to restore backup JSON.');
    } finally {
      setRestoringBackup(false);
    }
  };

  const handleTogglePatch = async (
    product: Product,
    patch: { status?: 'published' | 'hidden'; featured?: boolean },
  ) => {
    if (!adminToken) return;
    setActionError(null);
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        throw new Error(json.error || 'Failed to update product.');
      }
      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setAdminNotice(`Saved changes for "${product.name}".`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update product.');
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkStatus = async (status: 'published' | 'hidden') => {
    if (!adminToken || selectedIds.length === 0) return;
    setActionError(null);
    try {
      const res = await fetch('/api/admin/products/bulk-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ ids: selectedIds, status }),
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        throw new Error(json.error || 'Bulk update failed.');
      }
      const count = selectedIds.length;
      setSelectedIds([]);
      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setAdminNotice(`Saved visibility status (${status}) for ${count} product(s).`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Bulk action failed.');
    }
  };

  const confirmDelete = async () => {
    if (!adminToken || !deleteTarget || deleting) return;
    setActionError(null);
    setDeleting(true);
    const targetName = deleteTarget.name;
    const targetId = deleteTarget.id;
    try {
      const res = await fetch(`/api/admin/products/${targetId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        throw new Error(json.error || 'Failed to delete product.');
      }
      setDeleteTarget(null);
      setSelectedIds((prev) => prev.filter((id) => id !== targetId));
      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setAdminNotice(`Deleted "${targetName}" and saved changes to database.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      breadcrumb="Catalog / Products"
      title="Products"
      subtitle="Manage your product catalog and storefront synchronization"
      headerAction={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleDownloadBackup()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-[#0B2240] hover:border-[#0B2240] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#A67C35]" aria-hidden="true" />
            <span>Backup JSON</span>
          </button>

          <button
            type="button"
            disabled={restoringBackup}
            onClick={() => backupInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-[#0B2240] hover:border-[#0B2240] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-[#A67C35]" aria-hidden="true" />
            <span>{restoringBackup ? 'Restoring...' : 'Restore JSON'}</span>
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleRestoreBackup}
            className="sr-only"
          />

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-[#0B2240] hover:border-[#0B2240] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#A67C35]" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/products/new')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-xs font-bold hover:brightness-105 transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>
      }
    >
      {/* Top Summary Strip */}
      <div className="bg-white border border-[#EAE2D3] rounded-xl px-5 py-4 grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          </div>
          <div>
            <div className="text-lg font-display font-bold text-[#0B2240] tabular-nums">
              {metrics?.publishedProducts ?? 0}
            </div>
            <div className="text-xs text-slate-500">Active on Storefront</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <EyeOff className="w-4 h-4 text-amber-700" aria-hidden="true" />
          </div>
          <div>
            <div className="text-lg font-display font-bold text-[#0B2240] tabular-nums">
              {metrics?.hiddenProducts ?? 0}
            </div>
            <div className="text-xs text-slate-500">Hidden Drafts</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#F6F1E7] border border-[#EAE2D3] flex items-center justify-center shrink-0">
            <Star className="w-4 h-4 text-[#A67C35]" aria-hidden="true" />
          </div>
          <div>
            <div className="text-lg font-display font-bold text-[#0B2240] tabular-nums">
              {metrics?.featuredProducts ?? 0}
            </div>
            <div className="text-xs text-slate-500">Featured Selection</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#F6F1E7] border border-[#EAE2D3] flex items-center justify-center shrink-0">
            <FolderTree className="w-4 h-4 text-[#0B2240]" aria-hidden="true" />
          </div>
          <div>
            <div className="text-lg font-display font-bold text-[#0B2240] tabular-nums">
              {metrics?.totalCategories ?? 0}
            </div>
            <div className="text-xs text-slate-500">Active Categories</div>
          </div>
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

      {actionError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {actionError}
        </div>
      )}

      {/* Product Filter & Data Table Card */}
      <div className="bg-white border border-[#EAE2D3] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#EAE2D3] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-bold text-[#0B2240] tabular-nums">
              Products ({filtered.length})
            </span>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 pl-3 border-l border-[#EAE2D3]">
                <span className="text-xs text-slate-500 tabular-nums">
                  {selectedIds.length} selected:
                </span>
                <button
                  type="button"
                  onClick={() => void handleBulkStatus('published')}
                  className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                >
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => void handleBulkStatus('hidden')}
                  className="px-2.5 py-1 rounded bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
                >
                  Hide
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="relative">
              <label htmlFor="admin-prod-search" className="sr-only">
                Search products
              </label>
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-prod-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or SKU..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-[#EAE2D3] rounded-lg bg-[#FBF9F4] text-[#0B2240] focus:outline-none focus:border-[#0B2240]"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by brand"
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-[#EAE2D3] rounded-lg bg-[#FBF9F4] text-[#0B2240] focus:outline-none focus:border-[#0B2240]"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by visibility status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'hidden')}
              className="px-2.5 py-1.5 text-xs border border-[#EAE2D3] rounded-lg bg-[#FBF9F4] text-[#0B2240] focus:outline-none focus:border-[#0B2240]"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F6F1E7] border-b border-[#EAE2D3] text-xs font-semibold text-[#0B2240]">
                <th className="py-3 px-3 w-10">
                  <button
                    type="button"
                    aria-label="Select all visible products"
                    onClick={toggleSelectAll}
                    className="p-1 rounded text-slate-500 hover:text-[#0B2240]"
                  >
                    <CheckSquare className="w-4 h-4" />
                  </button>
                </th>
                <th className="py-3 px-3">Product</th>
                <th className="py-3 px-3">SKU</th>
                <th className="py-3 px-3">Brand</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3 text-center">Featured</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {filtered.map((product) => {
                const isSelected = selectedIds.includes(product.id);
                const isBusy = busyId === product.id;
                return (
                  <tr key={product.id} className="hover:bg-[#FBF9F4] transition-colors">
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${product.name}`}
                        checked={isSelected}
                        onChange={() => toggleSelectOne(product.id)}
                        className="w-4 h-4 rounded border-[#EAE2D3] text-[#0B2240]"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#EAE2D3] bg-[#FBF9F4] shrink-0">
                          <SafeImage
                            src={product.mainImage}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/products/${product.id}`)}
                          className="font-semibold text-[#0B2240] hover:text-[#A67C35] text-left line-clamp-1 max-w-[230px]"
                        >
                          {product.name}
                        </button>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-500 whitespace-nowrap">
                      {product.reference || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                      {product.brandId ? brandById.get(product.brandId) || '—' : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">
                      {categoryById.get(product.categoryId) || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        type="button"
                        disabled={isBusy}
                        aria-label={`Toggle featured status for ${product.name}`}
                        onClick={() =>
                          void handleTogglePatch(product, { featured: !product.featured })
                        }
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
                          product.featured
                            ? 'bg-[#CFA355]/20 text-[#A67C35]'
                            : 'text-slate-300 hover:text-slate-500'
                        }`}
                      >
                        <Star
                          className={`w-4 h-4 ${product.featured ? 'fill-[#CFA355]' : ''}`}
                        />
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        type="button"
                        disabled={isBusy}
                        aria-label={`Toggle visibility for ${product.name}`}
                        onClick={() =>
                          void handleTogglePatch(product, {
                            status: product.status === 'published' ? 'hidden' : 'published',
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                          product.status === 'published'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                        }`}
                      >
                        {product.status === 'published' ? (
                          <>
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Preview ${product.name}`}
                          onClick={() => setPreviewTarget(product)}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#0B2240] hover:bg-[#F6F1E7]"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => navigate(`/admin/products/${product.id}`)}
                          className="p-2 rounded-lg text-slate-500 hover:text-[#0B2240] hover:bg-[#F6F1E7]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => setDeleteTarget(product)}
                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-slate-500">
                    No products match your current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 bg-[#081B33]/60 flex items-center justify-center p-4"
        >
          <div className="bg-[#FBF9F4] rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#EAE2D3] space-y-4">
            <h2 id="delete-confirm-title" className="font-display text-lg font-bold text-[#0B2240]">
              Confirm Product Deletion
            </h2>
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently delete{' '}
              <strong className="text-[#0B2240]">{deleteTarget.name}</strong>? This will immediately
              remove it from the public catalog.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-slate-700 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Preview Modal */}
      {previewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          className="fixed inset-0 z-50 bg-[#081B33]/60 flex items-center justify-center p-4"
        >
          <div className="bg-[#FBF9F4] rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-[#EAE2D3] space-y-5 max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-[#A67C35] font-semibold">
                  Back-Office Product Sheet Preview
                </div>
                <h2 id="preview-modal-title" className="font-display text-xl font-bold text-[#0B2240]">
                  {previewTarget.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTarget(null)}
                className="px-3 py-1.5 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-slate-700"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#EAE2D3]">
                <SafeImage
                  src={previewTarget.mainImage}
                  alt={previewTarget.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-slate-500">Status: </span>
                  <strong className="text-[#0B2240] capitalize">{previewTarget.status}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Brand: </span>
                  <strong className="text-[#0B2240]">
                    {previewTarget.brandId ? brandById.get(previewTarget.brandId) : 'None'}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Category: </span>
                  <strong className="text-[#0B2240]">
                    {categoryById.get(previewTarget.categoryId)}
                  </strong>
                </div>
                {previewTarget.weightOrVolume && (
                  <div>
                    <span className="text-xs text-slate-500">Weight / Volume: </span>
                    <span>{previewTarget.weightOrVolume}</span>
                  </div>
                )}
                {previewTarget.originCountry && (
                  <div>
                    <span className="text-xs text-slate-500">Origin: </span>
                    <span>{previewTarget.originCountry}</span>
                  </div>
                )}
                <p className="text-xs text-slate-600 leading-relaxed pt-1">
                  {previewTarget.shortDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
