import type { Brand, Category, DashboardMetrics, Product } from '../types/catalog';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function isSafeUrl(url: string | undefined | null): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export interface ProductFilterOptions {
  search?: string;
  categoryId?: string;
  brandId?: string;
  status?: 'all' | 'published' | 'hidden';
  featuredOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export function filterAndPaginateProducts(
  products: Product[],
  options: ProductFilterOptions = {},
): PaginatedResult<Product> {
  const {
    search = '',
    categoryId = '',
    brandId = '',
    status = 'all',
    featuredOnly = false,
    page = 1,
    pageSize = 9,
  } = options;

  const q = search.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (status !== 'all' && p.status !== status) return false;
    if (featuredOnly && !p.featured) return false;
    if (categoryId && p.categoryId !== categoryId) return false;
    if (brandId && p.brandId !== brandId) return false;
    if (q) {
      const haystack = [
        p.name,
        p.reference,
        p.shortDescription,
        p.originCountry,
        String(p.id),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const safePageSize = Math.max(1, pageSize);
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  const items = filtered.slice(start, start + safePageSize);

  return {
    items,
    totalItems,
    totalPages,
    currentPage,
  };
}

export function getSimilarProducts(
  target: Product,
  publishedProducts: Product[],
  limit = 3,
): Product[] {
  const candidates = publishedProducts.filter(
    (p) => p.id !== target.id && p.status === 'published',
  );

  const scored = candidates.map((candidate) => {
    let score = 0;
    if (candidate.categoryId === target.categoryId) score += 3;
    if (target.brandId && candidate.brandId === target.brandId) score += 2;
    if (candidate.featured) score += 1;
    return { candidate, score };
  });

  scored.sort((a, b) => b.score - a.score || b.candidate.id - a.candidate.id);
  return scored.slice(0, limit).map((entry) => entry.candidate);
}

export function computeDashboardMetrics(
  products: Product[],
  categories: Category[],
  brands: Brand[],
): DashboardMetrics {
  let publishedProducts = 0;
  let hiddenProducts = 0;
  let featuredProducts = 0;

  for (const product of products) {
    if (product.status === 'published') {
      publishedProducts += 1;
    } else {
      hiddenProducts += 1;
    }
    if (product.featured) {
      featuredProducts += 1;
    }
  }

  return {
    totalProducts: products.length,
    publishedProducts,
    hiddenProducts,
    totalCategories: categories.length,
    totalBrands: brands.length,
    featuredProducts,
  };
}

export interface ProductValidationInput {
  name?: string;
  categoryId?: string;
  mainImage?: string;
  galleryImages?: string[];
  status?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateProductInput(input: ProductValidationInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Product name is required (minimum 2 characters).';
  }
  if (!input.categoryId || input.categoryId.trim().length === 0) {
    errors.categoryId = 'Category selection is required.';
  }
  if (!input.mainImage || input.mainImage.trim().length === 0) {
    errors.mainImage = 'A main product photo is required.';
  } else if (!isSafeUrl(input.mainImage)) {
    errors.mainImage = 'Main photo URL must be a safe http, https, or local path.';
  }

  if (Array.isArray(input.galleryImages)) {
    for (const url of input.galleryImages) {
      if (!isSafeUrl(url)) {
        errors.galleryImages = 'All gallery photo URLs must use safe http, https, or local paths.';
        break;
      }
    }
  }

  if (input.status && input.status !== 'published' && input.status !== 'hidden') {
    errors.status = 'Visibility status must be published or hidden.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function countMediaUsage(
  imageUrl: string,
  products: Product[],
  categories: Category[],
  brands: Brand[],
): number {
  let count = 0;
  for (const p of products) {
    if (p.mainImage === imageUrl) count += 1;
    if (p.galleryImages.includes(imageUrl)) count += 1;
  }
  for (const c of categories) {
    if (c.imageUrl === imageUrl) count += 1;
  }
  for (const b of brands) {
    if (b.logoUrl === imageUrl) count += 1;
  }
  return count;
}
