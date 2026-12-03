import { Check, Copy, Trash2, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { SafeImage } from '../../components/common/SafeImage';
import { useApp } from '../../context/AppContext';
import { countMediaUsage } from '../../utils/catalogLogic';

export function AdminMedia() {
  const { adminData, adminToken, refreshAdminData } = useApp();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const media = adminData?.media || [];
  const products = adminData?.products || [];
  const categories = adminData?.categories || [];
  const brands = adminData?.brands || [];

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    setError(null);
    setUploading(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
          altText: file.name.replace(/\.[^.]+$/, ''),
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Upload failed.');
      await refreshAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!adminToken) return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Unable to delete media asset.');
      await refreshAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  return (
    <AdminLayout
      breadcrumb="Catalog / Media Library"
      title="Media Library"
      subtitle="Upload and organize high-resolution product and brand imagery"
      headerAction={
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-xs font-bold hover:brightness-105 cursor-pointer transition-all">
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      }
    >
      <div className="bg-white border border-[#EAE2D3] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-slate-600">
          Import web-optimized product photos (JPEG, PNG, WebP up to 5 MB). Assets currently linked
          to products, categories, or brands cannot be deleted until replaced.
        </div>
        <div className="text-xs font-semibold text-[#0B2240] tabular-nums shrink-0">
          {media.length} stored assets
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {media.map((asset) => {
          const usage = countMediaUsage(asset.url, products, categories, brands);
          return (
            <div
              key={asset.id}
              className="bg-white border border-[#EAE2D3] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#FBF9F4] overflow-hidden">
                <SafeImage
                  src={asset.url}
                  alt={asset.altText || asset.filename}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#0B2240] truncate">
                    {asset.filename}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                    {Math.max(1, Math.round(asset.sizeBytes / 1024))} KB · Used in {usage} item(s)
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#F2ECE0]">
                  <button
                    type="button"
                    onClick={() => void handleCopy(asset.id, asset.url)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B2240] hover:text-[#A67C35]"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${asset.filename}`}
                    onClick={() => void handleDelete(asset.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}
