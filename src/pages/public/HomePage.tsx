import {
  ArrowRight,
  Award,
  Droplets,
  Globe2,
  Headphones,
  Leaf,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import React, { useState } from 'react';
import { SafeImage } from '../../components/common/SafeImage';
import { ProductCard } from '../../components/public/ProductCard';
import { useApp } from '../../context/AppContext';
import { translateBrandDescription, translateCategoryName } from '../../i18n';

function pickCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('olive') || lower.includes('oil') || lower.includes('huile')) return Droplets;
  if (lower.includes('cosmetic') || lower.includes('care')) return Sparkles;
  if (lower.includes('food') || lower.includes('agri') || lower.includes('date') || lower.includes('honey'))
    return Leaf;
  if (lower.includes('brand') || lower.includes('pack')) return Award;
  return Package;
}

export function HomePage() {
  const { catalog, loadingCatalog, navigate, language, t } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const heroSlides = [
    {
      image: '/src/assets/images/hero_global_trade_vessel_1795916911477.jpg',
      alt: 'Sterling Group Overseas container ship sailing across international trade routes at sunset',
      kicker: t.heroSlide1Kicker,
      title: t.heroSlide1Title,
      subtitle: t.heroSlide1Subtitle,
    },
    {
      image: '/src/assets/images/activity_port_warehousing_1795296330727.jpg',
      alt: 'Container port consolidation and logistics hub serving Tunisia and Dubai',
      kicker: t.heroSlide2Kicker,
      title: t.heroSlide2Title,
      subtitle: t.heroSlide2Subtitle,
    },
    {
      image: '/src/assets/images/hero_maritime_logistics_1795296330280.jpg',
      alt: 'Mediterranean olive oil and gourmet food export shipments',
      kicker: t.heroSlide3Kicker,
      title: t.heroSlide3Title,
      subtitle: t.heroSlide3Subtitle,
    },
  ];

  const trustPillars = [
    { icon: Globe2, label: t.pillarExport },
    { icon: ShieldCheck, label: t.pillarQuality },
    { icon: Package, label: t.pillarSelection },
    { icon: Headphones, label: t.pillarSupport },
  ];

  const activeSlide = heroSlides[slideIdx] || heroSlides[0];

  const featuredProducts = (
    catalog.products.filter((p) => p.featured).length > 0
      ? catalog.products.filter((p) => p.featured)
      : catalog.products
  ).slice(0, 6);

  const categoryById = new Map(catalog.categories.map((c) => [c.id, c]));
  const brandById = new Map(catalog.brands.map((b) => [b.id, b]));

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <div className="space-y-14 pb-8">
      {/* 1. Full-Bleed Maritime Hero with Left Scrim & Gold CTA */}
      <section className="relative bg-[#081B33] overflow-hidden min-h-[440px] lg:min-h-[500px] flex items-center border-b border-[#CFA355]/30">
        <img
          src={activeSlide.image}
          alt={activeSlide.alt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
        />
        <div
          className="absolute inset-0 bg-[#081B33]/75 md:bg-transparent md:bg-gradient-to-r md:from-[#081B33]/95 md:via-[#081B33]/70 md:to-[#081B33]/15"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1380px] mx-auto w-full px-4 sm:px-6 py-14 sm:py-16">
          <div className="max-w-xl space-y-5">
            <div className="text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#CFA355]">
              {activeSlide.kicker}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.12] tracking-tight [text-wrap:balance]">
              {activeSlide.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-200 tracking-wide">
              {activeSlide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-sm font-bold shadow-md hover:brightness-105 transition-all whitespace-nowrap"
              >
                <span>{t.exploreProductsBtn}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/50 bg-[#081B33]/55 text-white text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap backdrop-blur-xs"
              >
                <span>{t.contactUsBtn}</span>
              </button>
            </div>
          </div>

          {/* Slide Dots */}
          <div className="mt-8 flex items-center justify-center sm:justify-start gap-2">
            {heroSlides.map((s, idx) => (
              <button
                key={s.kicker}
                type="button"
                aria-label={`Show slide ${idx + 1}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === slideIdx
                    ? 'w-6 bg-[#CFA355]'
                    : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Search Bar + 4 Trust Pillars Strip */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 -mt-6 relative z-20">
        <div className="bg-white border border-[#EAE2D3] rounded-2xl p-4 sm:p-5 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <form onSubmit={handleHeroSearch} className="lg:col-span-6 flex items-center gap-2">
            <div className="relative flex-1">
              <label htmlFor="home-catalog-search" className="sr-only">
                {t.searchPlaceholder}
              </label>
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="home-catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#FBF9F4] border border-[#EAE2D3] rounded-lg text-[#0B2240] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0B2240]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#081B33] text-white text-sm font-semibold hover:bg-[#15345B] transition-colors whitespace-nowrap shrink-0"
            >
              {t.searchBtn}
            </button>
          </form>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 lg:pt-0 lg:pl-4 lg:border-l border-[#EAE2D3]">
            {trustPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.label} className="flex flex-col items-center text-center gap-1.5">
                  <div className="w-9 h-9 rounded-lg bg-[#FBF9F4] border border-[#EAE2D3] flex items-center justify-center text-[#A67C35]">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-[#0B2240] leading-tight">
                    {pillar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. OUR CATEGORIES — Explore Our Product Range */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3 text-[11px] font-bold tracking-[0.2em] text-[#A67C35]">
            <span className="w-10 h-px bg-[#CFA355]/60" aria-hidden="true" />
            <span>{t.ourCategoriesEyebrow}</span>
            <span className="w-10 h-px bg-[#CFA355]/60" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#0B2240] tracking-tight [text-wrap:balance]">
            {t.ourCategoriesTitle}
          </h2>
        </div>

        <div
          className={`grid grid-cols-2 sm:grid-cols-3 gap-4 ${
            catalog.categories.length <= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-4 xl:grid-cols-6'
          }`}
        >
          {catalog.categories.map((category) => {
            const CatIcon = pickCategoryIcon(category.name);
            const localizedName = translateCategoryName(language, category.id, category.name);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => navigate(`/products?category=${encodeURIComponent(category.id)}`)}
                className="group bg-[#F6F1E7] border border-[#EAE2D3] rounded-xl overflow-hidden text-center flex flex-col hover:border-[#CFA355] hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFA355]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-white">
                  <SafeImage
                    src={category.imageUrl}
                    alt={localizedName}
                    fallbackLabel={localizedName}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="relative px-3 pb-4 pt-6 flex-1 flex flex-col items-center justify-center">
                  <div className="w-10 h-10 -mt-11 mb-2 rounded-full bg-white border border-[#CFA355]/60 shadow-xs flex items-center justify-center text-[#A67C35] group-hover:bg-[#081B33] group-hover:text-[#CFA355] transition-colors">
                    <CatIcon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#0B2240] leading-snug line-clamp-2">
                    {localizedName}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Bottom Split: FEATURED PRODUCTS ("Our Selection") + OUR BRANDS */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Cols: Featured Products */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE2D3] pb-3">
            <div>
              <div className="text-[11px] font-bold tracking-[0.18em] text-[#A67C35]">
                {t.featuredEyebrow}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2240]">
                {t.featuredTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B2240] hover:text-[#A67C35] transition-colors whitespace-nowrap"
            >
              <span>{t.viewAllProducts}</span>
              <ArrowRight className="w-4 h-4 text-[#CFA355]" aria-hidden="true" />
            </button>
          </div>

          {loadingCatalog ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 rounded-xl bg-[#F6F1E7] animate-pulse border border-[#EAE2D3]"
                />
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="bg-white border border-[#EAE2D3] rounded-xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">{t.noPublishedProducts}</p>
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="px-5 py-2 rounded-lg bg-[#081B33] text-white text-xs font-semibold"
              >
                {t.openFullCatalog}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={categoryById.get(product.categoryId)}
                  brand={product.brandId ? brandById.get(product.brandId) : null}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right 4 Cols: Our Brands Spotlight Card */}
        <aside className="lg:col-span-4 bg-white border border-[#EAE2D3] rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="border-b border-[#EAE2D3] pb-3">
            <div className="text-[11px] font-bold tracking-[0.18em] text-[#A67C35]">
              {t.portfolioEyebrow}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#0B2240]">{t.ourBrandsTitle}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {catalog.brands.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => navigate(`/products?brand=${encodeURIComponent(brand.id)}`)}
                className="group w-full p-3.5 rounded-xl bg-[#FBF9F4] border border-[#EAE2D3] hover:border-[#CFA355] hover:bg-white flex items-center gap-3.5 text-left transition-all"
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-white border border-[#EAE2D3] shrink-0">
                  <SafeImage
                    src={brand.logoUrl}
                    alt={`${brand.name} logo`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-base font-bold text-[#0B2240] group-hover:text-[#A67C35] transition-colors truncate">
                    {brand.name}
                  </div>
                  <div className="text-xs text-slate-500 line-clamp-1">
                    {translateBrandDescription(language, brand.id, brand.description)}
                  </div>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#CFA355] shrink-0 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('/products')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#EAE2D3] bg-[#FBF9F4] hover:border-[#0B2240] text-xs font-semibold text-[#0B2240] transition-colors"
          >
            <span>{t.viewAllBrands}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#CFA355]" aria-hidden="true" />
          </button>
        </aside>
      </section>
    </div>
  );
}
