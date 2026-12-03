import { Check, Upload, X } from 'lucide-react';
import React, { useState } from 'react';
import { SafeImage } from '../common/SafeImage';
import { useApp } from '../../context/AppContext';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  title?: string;
}

export function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  title = 'Select or Upload Image',
}: MediaPickerModalProps) {
  const { adminData, adminToken, refreshAdminData } = useApp();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    setUploadError(null);
    setUploading(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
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
          dataBase64: dataUrl,
          altText: file.name.replace(/\.[^.]+$/, ''),
        }),
      });

      const json = (await res.json()) as { asset?: { url: string }; error?: string };
      if (!res.ok || !json.asset) {
        throw new Error(json.error || 'Image upload failed.');
      }
      await refreshAdminData();
      onSelect(json.asset.url);
      onClose();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-picker-title"
      className="fixed inset-0 z-50 bg-[#081B33]/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-[#FBF9F4] rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-[#EAE2D3] space-y-5 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between gap-4">
          <h2 id="media-picker-title" className="font-display text-lg font-bold text-[#0B2240]">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close media picker"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-[#0B2240] hover:bg-[#EAE2D3]/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload New File Bar */}
        <div className="bg-white border border-dashed border-[#CFA355] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-600">
            <strong className="text-[#0B2240]">Upload new image</strong> (JPEG, PNG, or WebP · Max 5 MB)
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-xs font-bold hover:brightness-105 cursor-pointer transition-all">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{uploading ? 'Uploading...' : 'Choose Image File'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>

        {uploadError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {uploadError}
          </div>
        )}

        {/* Existing Media Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pr-1">
          {(adminData?.media || []).map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => {
                onSelect(asset.url);
                onClose();
              }}
              className="group relative border border-[#EAE2D3] rounded-xl overflow-hidden bg-white text-left hover:border-[#CFA355] transition-colors"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F1E7]">
                <SafeImage
                  src={asset.url}
                  alt={asset.altText || asset.filename}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2 bg-white border-t border-[#EAE2D3]">
                <div className="text-[11px] font-medium text-[#0B2240] truncate">
                  {asset.filename}
                </div>
              </div>
              <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#081B33] text-[#CFA355] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
