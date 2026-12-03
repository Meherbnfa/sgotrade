import { ArrowLeft, Globe2, Mail, MessageCircle, Package, Scale } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SafeImage } from '../../components/common/SafeImage';
import { ProductCard } from '../../components/public/ProductCard';
import { useApp } from '../../context/AppContext';
import { translateCategoryName } from '../../i18n';
import type { Brand, Category, Product } from '../../types/catalog';

interface ProductDetailPayload {
  product: Product;
  category: Category | null;
  brand: Brand | null;
  similarProducts: Product[];
}

export function ProductDetailPage({ slug }: { slug: string }) {
  const { catalog, navigate, language, t } = useApp();
  const [data, setData] = useState<ProductDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    fetch(`/api/public/products/${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Not found');
        }
        return (await res.json()) as ProductDetailPayload;
      })
      .then((payload) => {
        if (!active) return;
        setData(payload);
        setActiveImage(payload.product.mainImage);
        document.title =
          payload.product.metaTitle || `${payload.product.name} | Sterling Group Overseas`;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && (payload.product.metaDescription || payload.product.shortDescription)) {
          metaDesc.setAttribute(
            'content',
            payload.product.metaDescription || payload.product.shortDescription,
          );
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      document.title = 'Sterling Group Overseas — International B2B Trade & Wholesale Export';
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-10">
        <div className="h-[480px] rounded-2xl bg-[#F6F1E7] animate-pulse border border-[#EAE2D3]" />
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-12">
        <div className="bg-white border border-[#EAE2D3] rounded-2xl p-12 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#0B2240]">
            {t.productUnavailableTitle}
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">{t.productUnavailableDesc}</p>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#081B33] text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.backToCatalog}</span>
          </button>
        </div>
      </div>
    );
  }

  const { product, category, brand, similarProducts } = data;
  const gallery = Array.from(
    new Set([product.mainImage, ...(product.galleryImages || [])].filter(Boolean)),
  );
  const categoryById = new Map(catalog.categories.map((c) => [c.id, c]));
  const brandById = new Map(catalog.brands.map((b) => [b.id, b]));
  const localizedCategoryName = category
    ? translateCategoryName(language, category.id, category.name)
    : '';

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-8 space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="hover:text-[#0B2240] transition-colors"
        >
          {t.navHome}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="hover:text-[#0B2240] transition-colors"
        >
          {t.ourProductsLink}
        </button>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => navigate(`/products?category=${encodeURIComponent(category.id)}`)}
              className="hover:text-[#0B2240] transition-colors"
            >
              {localizedCategoryName}
            </button>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-[#0B2240] font-semibold">{product.name}</span>
      </nav>

      {/* Main Product Overview Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Interactive Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-[#EAE2D3]">
            <SafeImage
              src={activeImage || product.mainImage}
              alt={product.name}
              fallbackLabel={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {gallery.map((imgUrl, idx) => {
                const isSelected = (activeImage || product.mainImage) === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`View gallery photo ${idx + 1} for ${product.name}`}
                    className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                      isSelected
                        ? 'border-[#0B2240] ring-2 ring-[#CFA355]/45'
                        : 'border-[#EAE2D3] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Product Identity & Export Metadata */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              {brand && <span className="text-[#A67C35] font-bold">{brand.name}</span>}
              {brand && localizedCategoryName && <span aria-hidden="true">·</span>}
              {localizedCategoryName && <span>{localizedCategoryName}</span>}
              {product.reference && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-600">SKU: {product.reference}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B2240] leading-tight [text-wrap:balance]">
              {product.name}
            </h1>

            {product.shortDescription && (
              <p className="text-base text-slate-600 leading-relaxed">{product.shortDescription}</p>
            )}
          </div>

          {/* Core Export Logistics Attributes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white rounded-2xl p-5 border border-[#EAE2D3]">
            {product.weightOrVolume && (
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Scale className="w-3.5 h-3.5 text-[#A67C35]" aria-hidden="true" />
                  <span>{t.weightVolumeLabel}</span>
                </div>
                <div className="text-sm font-semibold text-[#0B2240]">{product.weightOrVolume}</div>
              </div>
            )}
            {product.originCountry && (
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Globe2 className="w-3.5 h-3.5 text-[#A67C35]" aria-hidden="true" />
                  <span>{t.originCountryLabel}</span>
                </div>
                <div className="text-sm font-semibold text-[#0B2240]">{product.originCountry}</div>
              </div>
            )}
            {product.packaging && (
              <div className="space-y-1 sm:col-span-3 pt-2 border-t border-[#EAE2D3]">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Package className="w-3.5 h-3.5 text-[#A67C35]" aria-hidden="true" />
                  <span>{t.exportPackagingLabel}</span>
                </div>
                <div className="text-sm font-medium text-[#0B2240]">{product.packaging}</div>
              </div>
            )}
          </div>

          {/* B2B Direct Contact Actions (no online ordering / quote cart) */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#081B33] text-white text-sm font-semibold hover:bg-[#15345B] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#CFA355]" aria-hidden="true" />
              <span>{t.contactUsBtn}</span>
            </button>

            <a
              href={`https://wa.me/21626170771?text=${encodeURIComponent(
                `Hello Sterling Group Overseas, I would like wholesale information on: ${product.name}`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#EAE2D3] bg-white text-[#0B2240] text-sm font-semibold hover:border-[#0B2240] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              <span>{t.whatsappTunisiaBtn}</span>
            </a>

            <a
              href={`https://wa.me/971503551980?text=${encodeURIComponent(
                `Hello Sterling Group Overseas, I would like wholesale information on: ${product.name}`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#EAE2D3] bg-white text-[#0B2240] text-sm font-semibold hover:border-[#0B2240] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              <span>{t.whatsappUaeBtn}</span>
            </a>
          </div>

          {/* Detailed Description */}
          {product.detailedDescription && (
            <div className="space-y-2 pt-2 border-t border-[#EAE2D3]">
              <h2 className="font-display text-base font-bold text-[#0B2240]">
                {t.detailedOverviewTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {product.detailedDescription}
              </p>
            </div>
          )}

          {/* Technical Specifications */}
          {product.technicalSpecs && product.technicalSpecs.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-[#EAE2D3]">
              <h2 className="font-display text-base font-bold text-[#0B2240]">
                {t.technicalSpecsTitle}
              </h2>
              <div className="border border-[#EAE2D3] rounded-xl overflow-hidden bg-white">
                <table className="w-full text-sm">
                  <tbody>
                    {product.technicalSpecs.map((spec, idx) => (
                      <tr
                        key={`${spec.label}-${idx}`}
                        className={idx % 2 === 0 ? 'bg-[#F6F1E7]/55' : 'bg-white'}
                      >
                        <th className="text-left px-4 py-2.5 font-semibold text-[#0B2240] w-2/5 border-r border-[#EAE2D3]">
                          {spec.label}
                        </th>
                        <td className="px-4 py-2.5 text-slate-700">{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#EAE2D3]">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-[#0B2240]">
              {t.similarProductsTitle}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="text-xs font-semibold text-[#0B2240] hover:text-[#A67C35]"
            >
              {t.viewFullCatalog}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarProducts.map((sim) => (
              <ProductCard
                key={sim.id}
                product={sim}
                category={categoryById.get(sim.categoryId)}
                brand={sim.brandId ? brandById.get(sim.brandId) : null}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
