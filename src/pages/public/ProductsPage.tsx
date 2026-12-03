import { ChevronLeft, ChevronRight, Heart, RotateCcw, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductCard } from '../../components/public/ProductCard';
import { useApp } from '../../context/AppContext';
import { translateCategoryName } from '../../i18n';
import { filterAndPaginateProducts } from '../../utils/catalogLogic';

const PAGE_SIZE = 6;

export function ProductsPage() {
  const { catalog, loadingCatalog, searchParams, navigate, favoriteIds, language, t } = useApp();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || '');
  const [onlySaved, setOnlySaved] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || '');
    setSelectedBrand(searchParams.get('brand') || '');
    setPage(1);
  }, [searchParams]);

  const categoryById = new Map(catalog.categories.map((c) => [c.id, c]));
  const brandById = new Map(catalog.brands.map((b) => [b.id, b]));

  const sourceProducts = onlySaved
    ? catalog.products.filter((p) => favoriteIds.includes(p.id))
    : catalog.products;

  const result = filterAndPaginateProducts(sourceProducts, {
    search,
    categoryId: selectedCategory,
    brandId: selectedBrand,
    status: 'published',
    page,
    pageSize: PAGE_SIZE,
  });

  const handleReset = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedBrand('');
    setOnlySaved(false);
    setPage(1);
    navigate('/products');
  };

  const hasFilters = Boolean(search.trim() || selectedCategory || selectedBrand || onlySaved);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
      {/* Page Header */}
      <div className="bg-[#081B33] text-white rounded-2xl p-8 sm:p-10 border border-[#CFA355]/30 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="text-[11px] font-bold tracking-[0.18em] text-[#CFA355]">
            {t.catalogEyebrow}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            {t.catalogTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-300">{t.catalogSubtitle}</p>
        </div>
        <div className="text-sm text-slate-300 tabular-nums shrink-0">
          {t.showingPrefix} <span className="text-[#CFA355] font-bold">{result.totalItems}</span>{' '}
          {result.totalItems === 1 ? t.publishedSingular : t.publishedPlural}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-[#EAE2D3] rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
        <div className="md:col-span-4">
          <label
            htmlFor="catalog-search-input"
            className="block text-xs font-semibold text-[#0B2240] mb-1.5"
          >
            {t.searchProductLabel}
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search-input"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t.searchProductPlaceholder}
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg text-[#0B2240] focus:outline-none focus:bg-white focus:border-[#0B2240]"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="catalog-category-filter"
            className="block text-xs font-semibold text-[#0B2240] mb-1.5"
          >
            {t.categoryLabel}
          </label>
          <select
            id="catalog-category-filter"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2.5 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg text-[#0B2240] focus:outline-none focus:border-[#0B2240]"
          >
            <option value="">{t.allCategories}</option>
            {catalog.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {translateCategoryName(language, cat.id, cat.name)}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="catalog-brand-filter"
            className="block text-xs font-semibold text-[#0B2240] mb-1.5"
          >
            {t.brandLabel}
          </label>
          <select
            id="catalog-brand-filter"
            value={selectedBrand}
            onChange={(e) => {
              setSelectedBrand(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2.5 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg text-[#0B2240] focus:outline-none focus:border-[#0B2240]"
          >
            <option value="">{t.allBrands}</option>
            {catalog.brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOnlySaved((v) => !v);
              setPage(1);
            }}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              onlySaved
                ? 'bg-[#CFA355] border-[#CFA355] text-[#081B33]'
                : 'bg-[#FBF9F4] border-[#EAE2D3] text-[#0B2240] hover:border-[#CFA355]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${onlySaved ? 'fill-[#081B33]' : ''}`} aria-hidden="true" />
            <span>
              {t.savedLabel} ({favoriteIds.length})
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={!hasFilters}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#EAE2D3] bg-[#FBF9F4] text-xs font-semibold text-[#0B2240] hover:border-[#0B2240] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.resetBtn}</span>
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {loadingCatalog ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 rounded-xl bg-[#F6F1E7] animate-pulse border border-[#EAE2D3]"
            />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <div className="bg-white border border-[#EAE2D3] rounded-2xl p-12 text-center space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B2240]">{t.noMatchingTitle}</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">{t.noMatchingSubtitle}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-2.5 rounded-lg bg-[#081B33] text-white text-xs font-semibold hover:bg-[#15345B]"
            >
              {t.showAllPublished}
            </button>
          )}
        </div>
      ) : (
        <>
          <div
            data-testid="public-products-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {result.items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                category={categoryById.get(product.categoryId)}
                brand={product.brandId ? brandById.get(product.brandId) : null}
              />
            ))}
          </div>

          {/* Pagination */}
          {result.totalPages > 1 && (
            <nav
              aria-label="Catalog pagination"
              className="flex items-center justify-center gap-2 pt-4"
            >
              <button
                type="button"
                disabled={result.currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-[#0B2240] hover:bg-[#F6F1E7] disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t.previousBtn}</span>
              </button>

              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setPage(pageNum)}
                  aria-current={pageNum === result.currentPage ? 'page' : undefined}
                  className={`w-9 h-9 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                    pageNum === result.currentPage
                      ? 'bg-[#081B33] text-white'
                      : 'border border-[#EAE2D3] bg-white text-[#0B2240] hover:bg-[#F6F1E7]'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={result.currentPage >= result.totalPages}
                onClick={() => setPage((p) => Math.min(result.totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-[#0B2240] hover:bg-[#F6F1E7] disabled:opacity-40"
              >
                <span>{t.nextBtn}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
