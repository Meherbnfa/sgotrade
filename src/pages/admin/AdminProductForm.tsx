import { ArrowLeft, Barcode, Eye, ImagePlus, Plus, Printer, Save, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { SafeImage } from '../../components/common/SafeImage';
import { useApp } from '../../context/AppContext';
import type { ProductVisibility, TechnicalSpec } from '../../types/catalog';
import { validateProductInput } from '../../utils/catalogLogic';

interface AdminProductFormProps {
  productId?: number;
}

function renderBarcodeBars(seedValue: string): { x: number; w: number }[] {
  const code = (seedValue || 'SGO00024568').trim();
  const bars: { x: number; w: number }[] = [];
  let cursor = 6;
  for (let i = 0; i < 34; i++) {
    const ch = code.charCodeAt(i % code.length);
    const width = ((ch + i * 7) % 3) + 1;
    const gap = ((ch + i * 3) % 2) + 2;
    bars.push({ x: cursor, w: width });
    cursor += width + gap;
  }
  return bars;
}

export function AdminProductForm({ productId }: AdminProductFormProps) {
  const {
    adminData,
    adminToken,
    navigate,
    refreshAdminData,
    refreshCatalog,
    setAdminNotice,
    broadcastCatalogSync,
  } = useApp();
  const isEditing = typeof productId === 'number' && !Number.isNaN(productId);
  const existingProduct = isEditing
    ? adminData?.products.find((p) => p.id === productId)
    : undefined;

  const categories = adminData?.categories || [];
  const brands = adminData?.brands || [];

  const [name, setName] = useState('');
  const [reference, setReference] = useState('');
  const [brandId, setBrandId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedDescription, setDetailedDescription] = useState('');
  const [technicalSpecs, setTechnicalSpecs] = useState<TechnicalSpec[]>([{ label: '', value: '' }]);
  const [originCountry, setOriginCountry] = useState('');
  const [weightOrVolume, setWeightOrVolume] = useState('');
  const [packaging, setPackaging] = useState('');
  const [mainImage, setMainImage] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<ProductVisibility>('published');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');

  const [pickerMode, setPickerMode] = useState<'main' | 'gallery' | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (existingProduct) {
      setName(existingProduct.name);
      setReference(existingProduct.reference || '');
      setBrandId(existingProduct.brandId || '');
      setCategoryId(existingProduct.categoryId);
      setShortDescription(existingProduct.shortDescription || '');
      setDetailedDescription(existingProduct.detailedDescription || '');
      setTechnicalSpecs(
        existingProduct.technicalSpecs.length > 0
          ? existingProduct.technicalSpecs
          : [{ label: '', value: '' }],
      );
      setOriginCountry(existingProduct.originCountry || '');
      setWeightOrVolume(existingProduct.weightOrVolume || '');
      setPackaging(existingProduct.packaging || '');
      setMainImage(existingProduct.mainImage);
      setGalleryImages(existingProduct.galleryImages || []);
      setFeatured(existingProduct.featured);
      setStatus(existingProduct.status);
      setMetaTitle(existingProduct.metaTitle || '');
      setMetaDescription(existingProduct.metaDescription || '');
    } else if (!isEditing && categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [existingProduct, isEditing, categories, categoryId]);

  const handleSpecChange = (index: number, field: 'label' | 'value', val: string) => {
    setTechnicalSpecs((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row)),
    );
  };

  const addSpecRow = () => {
    setTechnicalSpecs((prev) => [...prev, { label: '', value: '' }]);
  };

  const removeSpecRow = (index: number) => {
    setTechnicalSpecs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleGenerateReference = () => {
    const prefix = 'SGO';
    const num = String(Math.floor(100000 + Math.random() * 899999));
    setReference(`${prefix}-${num}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setFormError(null);

    const validation = validateProductInput({
      name,
      categoryId,
      mainImage,
      galleryImages,
      status,
    });
    if (!validation.valid) {
      setFormError(Object.values(validation.errors)[0]);
      return;
    }

    const cleanedSpecs = technicalSpecs
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label.length > 0 && s.value.length > 0);

    setSaving(true);
    try {
      const payload = {
        name,
        reference,
        brandId: brandId || null,
        categoryId,
        shortDescription,
        detailedDescription,
        technicalSpecs: cleanedSpecs,
        originCountry,
        weightOrVolume,
        packaging,
        mainImage,
        galleryImages: Array.from(new Set([mainImage, ...galleryImages].filter(Boolean))),
        featured,
        status,
        metaTitle,
        metaDescription,
      };

      const url = isEditing ? `/api/admin/products/${productId}` : '/api/admin/products';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as { error?: string; product?: { name?: string } };
      if (!res.ok) {
        throw new Error(json.error || 'Failed to save product.');
      }

      await Promise.all([refreshAdminData(), refreshCatalog()]);
      broadcastCatalogSync();
      setAdminNotice(
        isEditing
          ? `Changes saved to database for "${json.product?.name || name}".`
          : `Product "${json.product?.name || name}" created and saved to database.`,
      );
      navigate('/admin/products');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const barcodeText = reference.trim() || `SGO000${productId || 24568}`;
  const barcodeBars = renderBarcodeBars(barcodeText);

  return (
    <AdminLayout
      breadcrumb={`Catalog / Products / ${isEditing ? 'Edit Product' : 'New Product'}`}
      title={isEditing ? `Edit: ${existingProduct?.name || `Product #${productId}`}` : 'Create New Product'}
      subtitle={isEditing ? 'Update catalog specifications & visibility' : 'Add a new product to your catalog'}
      headerAction={
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-[#0B2240] hover:border-[#0B2240]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to List</span>
          </button>
          {isEditing && existingProduct && existingProduct.status === 'published' && (
            <button
              type="button"
              onClick={() => navigate(`/products/${existingProduct.slug}`)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-[#0B2240] hover:border-[#0B2240]"
            >
              <Eye className="w-3.5 h-3.5 text-[#A67C35]" aria-hidden="true" />
              <span>View Live Page</span>
            </button>
          )}
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {formError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-red-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Columns: Core Details, Descriptions, Packaging & SEO */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-[#EAE2D3] rounded-xl p-6 space-y-5">
              <h2 className="font-display text-base font-bold text-[#0B2240] border-b border-[#EAE2D3] pb-3">
                General Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="p-name" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                    Product Name *
                  </label>
                  <input
                    id="p-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. O'life Extra Virgin Olive Oil — Reserve 750ml"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                  />
                </div>
                <div>
                  <label htmlFor="p-brand" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                    Brand
                  </label>
                  <select
                    id="p-brand"
                    value={brandId}
                    onChange={(e) => setBrandId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                  >
                    <option value="">No Brand / Generic Export</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="p-ref" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                    SKU / Reference
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="p-ref"
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="e.g. OL-EVOO-750"
                      className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateReference}
                      title="Generate SKU Reference"
                      className="px-2.5 py-2 rounded-lg bg-[#CFA355] text-[#081B33] text-xs font-bold hover:brightness-105 shrink-0"
                    >
                      <Barcode className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="p-cat" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                    Category *
                  </label>
                  <select
                    id="p-cat"
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="p-weight" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                    Unit / Weight
                  </label>
                  <input
                    id="p-weight"
                    type="text"
                    value={weightOrVolume}
                    onChange={(e) => setWeightOrVolume(e.target.value)}
                    placeholder="e.g. 750 ml / 5 kg"
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="p-short" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                  Short Description
                </label>
                <textarea
                  id="p-short"
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Concise B2B summary displayed below the product title..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                />
              </div>

              <div>
                <label htmlFor="p-detail" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                  Detailed Description
                </label>
                <textarea
                  id="p-detail"
                  rows={4}
                  value={detailedDescription}
                  onChange={(e) => setDetailedDescription(e.target.value)}
                  placeholder="Full commercial narrative, harvest details, quality certifications, and B2B positioning..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                />
              </div>
            </div>

            {/* Logistics & Technical Specs */}
            <div className="bg-white border border-[#EAE2D3] rounded-xl p-6 space-y-5">
              <h2 className="font-display text-base font-bold text-[#0B2240] border-b border-[#EAE2D3] pb-3">
                Export Packaging &amp; Technical Specifications
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="p-origin" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                    Country of Origin
                  </label>
                  <input
                    id="p-origin"
                    type="text"
                    value={originCountry}
                    onChange={(e) => setOriginCountry(e.target.value)}
                    placeholder="e.g. Tunisia"
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                  />
                </div>
                <div>
                  <label htmlFor="p-pack" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                    Packaging / Conditioning
                  </label>
                  <input
                    id="p-pack"
                    type="text"
                    value={packaging}
                    onChange={(e) => setPackaging(e.target.value)}
                    placeholder="e.g. 12 bottles / carton"
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0B2240]">
                    Technical Specifications
                  </span>
                  <button
                    type="button"
                    onClick={addSpecRow}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#A67C35] hover:text-[#0B2240]"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Row</span>
                  </button>
                </div>

                {technicalSpecs.map((spec, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <input
                      type="text"
                      aria-label={`Specification label ${idx + 1}`}
                      value={spec.label}
                      onChange={(e) => handleSpecChange(idx, 'label', e.target.value)}
                      placeholder="Property (e.g. Acidity)"
                      className="sm:col-span-5 px-3 py-2 text-xs bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                    />
                    <input
                      type="text"
                      aria-label={`Specification value ${idx + 1}`}
                      value={spec.value}
                      onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                      placeholder="Value (e.g. < 0.25%)"
                      className="sm:col-span-6 px-3 py-2 text-xs bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                    />
                    <button
                      type="button"
                      aria-label={`Remove specification ${idx + 1}`}
                      onClick={() => removeSpecRow(idx)}
                      className="sm:col-span-1 p-2 text-slate-400 hover:text-red-600 justify-self-end"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* SEO Fields */}
            <div className="bg-white border border-[#EAE2D3] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#0B2240] border-b border-[#EAE2D3] pb-3">
                Search Engine Optimization (SEO)
              </h2>
              <div>
                <label htmlFor="p-meta-title" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                  Meta Title SEO
                </label>
                <input
                  id="p-meta-title"
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="Optional custom SEO page title"
                  className="w-full px-3.5 py-2 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                />
              </div>
              <div>
                <label htmlFor="p-meta-desc" className="block text-xs font-semibold text-[#0B2240] mb-1.5">
                  Meta Description SEO
                </label>
                <textarea
                  id="p-meta-desc"
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Optional SEO snippet description"
                  className="w-full px-3.5 py-2 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                />
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Toggles, Barcode Card, Main Image & Gallery */}
          <div className="lg:col-span-4 space-y-6">
            {/* Publishing Controls (Gold Toggles matching reference mockup) */}
            <div className="bg-white border border-[#EAE2D3] rounded-xl p-6 space-y-5">
              <h2 className="font-display text-base font-bold text-[#0B2240] border-b border-[#EAE2D3] pb-3">
                Publication &amp; Visibility
              </h2>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#0B2240]">Publish on Store</div>
                  <div className="text-[11px] text-slate-500">
                    {status === 'published' ? 'Visible on public storefront' : 'Hidden draft'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={status === 'published'}
                  aria-label="Toggle Publish on Store"
                  onClick={() =>
                    setStatus((prev) => (prev === 'published' ? 'hidden' : 'published'))
                  }
                  className={`relative w-12 h-6 rounded-full transition-colors p-0.5 ${
                    status === 'published' ? 'bg-[#C89B4B]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      status === 'published' ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#EAE2D3]">
                <div>
                  <div className="text-xs font-semibold text-[#0B2240]">Featured Selection</div>
                  <div className="text-[11px] text-slate-500">
                    Spotlight on public Home page
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={featured}
                  aria-label="Toggle featured product"
                  onClick={() => setFeatured((v) => !v)}
                  className={`relative w-12 h-6 rounded-full transition-colors p-0.5 ${
                    featured ? 'bg-[#C89B4B]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      featured ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-sm font-bold hover:brightness-105 disabled:opacity-50 transition-all"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>
                  {saving ? 'Saving...' : isEditing ? 'Save Changes & Sync' : 'Create Product & Sync'}
                </span>
              </button>
            </div>

            {/* Barcode Preview Card (matching bottom-right ERP mockup) */}
            <div className="bg-white border border-[#EAE2D3] rounded-xl p-5 space-y-3 text-center">
              <div className="bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg py-3 px-4 flex flex-col items-center">
                <svg viewBox="0 0 180 48" className="w-44 h-12" aria-hidden="true">
                  {barcodeBars.map((bar, idx) => (
                    <rect
                      key={idx}
                      x={bar.x}
                      y={4}
                      width={bar.w}
                      height={40}
                      fill="#081B33"
                    />
                  ))}
                </svg>
                <span className="font-mono text-xs font-semibold text-[#0B2240] tracking-wider mt-1">
                  {barcodeText}
                </span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#EAE2D3] bg-[#FBF9F4] text-xs font-semibold text-[#0B2240] hover:border-[#0B2240] transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-[#A67C35]" aria-hidden="true" />
                <span>Print Barcode</span>
              </button>
            </div>

            {/* Main Photo */}
            <div className="bg-white border border-[#EAE2D3] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-[#0B2240]">Main Photo *</h2>
                <button
                  type="button"
                  onClick={() => setPickerMode('main')}
                  className="text-xs font-semibold text-[#A67C35] hover:text-[#0B2240]"
                >
                  Select / Upload
                </button>
              </div>

              {mainImage ? (
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#EAE2D3] bg-[#FBF9F4]">
                  <SafeImage src={mainImage} alt="Main product" className="w-full h-full object-cover" />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPickerMode('main')}
                  className="w-full aspect-[4/3] rounded-xl border-2 border-dashed border-[#D8CBB3] bg-[#FBF9F4] flex flex-col items-center justify-center gap-2 text-xs text-slate-500 hover:border-[#0B2240]"
                >
                  <ImagePlus className="w-6 h-6 text-[#CFA355]" aria-hidden="true" />
                  <span>Choose or upload main product photo</span>
                </button>
              )}

              <div>
                <label htmlFor="p-main-url" className="block text-[11px] text-slate-500 mb-1">
                  Or paste verified image path / URL
                </label>
                <input
                  id="p-main-url"
                  type="text"
                  value={mainImage}
                  onChange={(e) => setMainImage(e.target.value)}
                  placeholder="/uploads/... or https://..."
                  className="w-full px-3 py-1.5 text-xs font-mono bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg focus:outline-none focus:bg-white focus:border-[#0B2240]"
                />
              </div>
            </div>

            {/* Additional Gallery Photos */}
            <div className="bg-white border border-[#EAE2D3] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-[#0B2240]">
                  Additional Gallery Photos
                </h2>
                <button
                  type="button"
                  onClick={() => setPickerMode('gallery')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#A67C35] hover:text-[#0B2240]"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Photo</span>
                </button>
              </div>

              {galleryImages.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No supplementary photos added yet. Main photo will be displayed automatically.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2.5">
                  {galleryImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative group aspect-square rounded-lg overflow-hidden border border-[#EAE2D3] bg-[#FBF9F4]"
                    >
                      <SafeImage src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        aria-label={`Remove gallery image ${idx + 1}`}
                        onClick={() =>
                          setGalleryImages((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                        }
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </form>

      <MediaPickerModal
        isOpen={pickerMode !== null}
        onClose={() => setPickerMode(null)}
        title={pickerMode === 'main' ? 'Select Main Product Photo' : 'Add Gallery Photo'}
        onSelect={(url) => {
          if (pickerMode === 'main') {
            setMainImage(url);
          } else if (pickerMode === 'gallery') {
            setGalleryImages((prev) => (prev.includes(url) ? prev : [...prev, url]));
          }
        }}
      />
    </AdminLayout>
  );
}
