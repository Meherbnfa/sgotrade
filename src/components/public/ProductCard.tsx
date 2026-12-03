import { ArrowRight, Heart } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { translateCategoryName } from '../../i18n';
import type { Brand, Category, Product } from '../../types/catalog';
import { SafeImage } from '../common/SafeImage';

interface ProductCardProps {
  product: Product;
  category?: Category;
  brand?: Brand | null;
}

export function ProductCard({ product, category, brand }: ProductCardProps) {
  const { navigate, favoriteIds, toggleFavorite, language, t } = useApp();

  const isFavorite = favoriteIds.includes(product.id);
  const categoryName = category ? translateCategoryName(language, category.id, category.name) : '';

  const openProduct = () => {
    navigate(`/products/${product.slug}`);
  };

  return (
    <article className="group bg-white border border-[#EAE2D3] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#CFA355]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F4EC] border-b border-[#EAE2D3]/70">
        <button
          type="button"
          onClick={openProduct}
          aria-label={`${t.viewDetailsBtn}: ${product.name}`}
          className="w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2240]"
        >
          <SafeImage
            src={product.mainImage}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          aria-label={isFavorite ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          aria-pressed={isFavorite}
          onClick={() => toggleFavorite(product.id)}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 border border-[#EAE2D3] flex items-center justify-center text-[#0B2240] hover:border-[#CFA355] transition-colors shadow-xs"
        >
          <Heart
            className={`w-4 h-4 ${isFavorite ? 'fill-[#CFA355] text-[#CFA355]' : 'text-slate-500'}`}
          />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500">
            {brand && <span className="text-[#A67C35] font-bold">{brand.name}</span>}
            {brand && categoryName && <span aria-hidden="true">·</span>}
            {categoryName && <span className="truncate">{categoryName}</span>}
          </div>

          <button
            type="button"
            onClick={openProduct}
            className="text-left block w-full focus-visible:outline-none"
          >
            <h3 className="font-display text-base font-bold text-[#0B2240] group-hover:text-[#A67C35] transition-colors leading-snug line-clamp-2">
              {product.name}
            </h3>
          </button>

          {(product.weightOrVolume || product.originCountry || product.reference) && (
            <p className="text-xs text-slate-500 truncate">
              {[product.weightOrVolume, product.originCountry, product.reference]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </div>

        <div className="pt-2.5 border-t border-[#F2ECE0]">
          <button
            type="button"
            onClick={openProduct}
            className="w-full inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#FBF9F4] border border-[#EAE2D3] text-xs font-semibold text-[#0B2240] group-hover:bg-[#081B33] group-hover:text-white group-hover:border-[#081B33] transition-colors"
          >
            <span>{t.viewDetailsBtn}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#CFA355]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
