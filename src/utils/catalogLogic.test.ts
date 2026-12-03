import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardMetrics,
  countMediaUsage,
  filterAndPaginateProducts,
  getSimilarProducts,
  isSafeUrl,
  slugify,
  validateProductInput,
} from './catalogLogic';
import type { Brand, Category, Product } from '../types/catalog';

const mockCategories: Category[] = [
  {
    id: 'cat-olive',
    name: 'Olive Oil & Condiments',
    slug: 'olive-oil-condiments',
    description: 'Mediterranean oils',
    imageUrl: '/src/assets/images/oil.jpg',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'cat-dates',
    name: 'Dates & Fruits',
    slug: 'dates-fruits',
    description: 'Tunisian dates',
    imageUrl: '/src/assets/images/dates.jpg',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
];

const mockBrands: Brand[] = [
  {
    id: 'brand-olife',
    name: "O'life",
    slug: 'olife',
    description: 'Flagship Mediterranean brand',
    logoUrl: '/src/assets/images/olife.jpg',
    featured: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
];

const mockProducts: Product[] = [
  {
    id: 101,
    name: "O'life Extra Virgin Olive Oil 750ml",
    slug: 'olife-extra-virgin-olive-oil-750ml',
    reference: 'OL-EVOO-750',
    brandId: 'brand-olife',
    categoryId: 'cat-olive',
    shortDescription: 'Cold-pressed single origin olive oil',
    detailedDescription: 'Export grade',
    technicalSpecs: [{ label: 'Acidity', value: '< 0.3%' }],
    originCountry: 'Tunisia',
    weightOrVolume: '750 ml',
    packaging: '12 bottles / carton',
    mainImage: '/src/assets/images/oil.jpg',
    galleryImages: [],
    featured: true,
    status: 'published',
    metaTitle: '',
    metaDescription: '',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 102,
    name: "O'life Infused Garlic Olive Oil 250ml",
    slug: 'olife-infused-garlic-olive-oil-250ml',
    reference: 'OL-GAR-250',
    brandId: 'brand-olife',
    categoryId: 'cat-olive',
    shortDescription: 'Aromatic condiment oil',
    detailedDescription: 'Gourmet line',
    technicalSpecs: [],
    originCountry: 'Tunisia',
    weightOrVolume: '250 ml',
    packaging: '24 bottles / carton',
    mainImage: '/src/assets/images/oil.jpg',
    galleryImages: [],
    featured: false,
    status: 'published',
    metaTitle: '',
    metaDescription: '',
    createdAt: '2026-01-02T00:00:00Z',
    updatedAt: '2026-01-02T00:00:00Z',
  },
  {
    id: 103,
    name: 'Hidden Draft Olive Oil 1L',
    slug: 'hidden-draft-olive-oil-1l',
    reference: 'OL-DRAFT-1L',
    brandId: 'brand-olife',
    categoryId: 'cat-olive',
    shortDescription: 'Not yet published',
    detailedDescription: '',
    technicalSpecs: [],
    originCountry: 'Tunisia',
    weightOrVolume: '1 L',
    packaging: 'Carton',
    mainImage: '/src/assets/images/oil.jpg',
    galleryImages: [],
    featured: true,
    status: 'hidden',
    metaTitle: '',
    metaDescription: '',
    createdAt: '2026-01-03T00:00:00Z',
    updatedAt: '2026-01-03T00:00:00Z',
  },
  {
    id: 104,
    name: 'Deglet Nour Dates Royal Box',
    slug: 'deglet-nour-dates-royal-box',
    reference: 'SG-DAT-1KG',
    brandId: null,
    categoryId: 'cat-dates',
    shortDescription: 'Sun-ripened Tunisian dates',
    detailedDescription: '',
    technicalSpecs: [],
    originCountry: 'Tunisia',
    weightOrVolume: '1 kg',
    packaging: '10 boxes / master carton',
    mainImage: '/src/assets/images/dates.jpg',
    galleryImages: [],
    featured: true,
    status: 'published',
    metaTitle: '',
    metaDescription: '',
    createdAt: '2026-01-04T00:00:00Z',
    updatedAt: '2026-01-04T00:00:00Z',
  },
];

test('slugify normalizes accents and punctuation cleanly', () => {
  assert.equal(slugify("O'life Réserve — 750ml!"), 'o-life-reserve-750ml');
});

test('isSafeUrl allows relative and https URLs and rejects javascript/data schemes', () => {
  assert.equal(isSafeUrl('/uploads/sample.jpg'), true);
  assert.equal(isSafeUrl('https://sterlinggroupoverseas.com/img.png'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('//evil.example/img.png'), false);
});

test('filterAndPaginateProducts filters by published status, search, category, and paginates', () => {
  const pubOnly = filterAndPaginateProducts(mockProducts, { status: 'published', pageSize: 2, page: 1 });
  assert.equal(pubOnly.totalItems, 3);
  assert.equal(pubOnly.totalPages, 2);
  assert.equal(pubOnly.items.length, 2);

  const searchRes = filterAndPaginateProducts(mockProducts, {
    status: 'published',
    search: 'OL-GAR',
  });
  assert.equal(searchRes.totalItems, 1);
  assert.equal(searchRes.items[0].id, 102);

  const featuredPublished = filterAndPaginateProducts(mockProducts, {
    status: 'published',
    featuredOnly: true,
  });
  assert.equal(featuredPublished.totalItems, 2);
  assert.ok(featuredPublished.items.every((p) => p.status === 'published' && p.featured));
});

test('getSimilarProducts excludes target and hidden items and prioritizes same category/brand', () => {
  const similar = getSimilarProducts(mockProducts[0], mockProducts, 3);
  assert.equal(similar.length, 2);
  assert.equal(similar[0].id, 102);
  assert.ok(similar.every((p) => p.id !== 101 && p.status === 'published'));
});

test('computeDashboardMetrics computes exact counts', () => {
  const metrics = computeDashboardMetrics(mockProducts, mockCategories, mockBrands);
  assert.deepEqual(metrics, {
    totalProducts: 4,
    publishedProducts: 3,
    hiddenProducts: 1,
    totalCategories: 2,
    totalBrands: 1,
    featuredProducts: 3,
  });
});

test('validateProductInput enforces required fields and safe URLs', () => {
  const invalid = validateProductInput({ name: '', categoryId: '', mainImage: 'javascript:alert(1)' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.categoryId);
  assert.ok(invalid.errors.mainImage);

  const valid = validateProductInput({
    name: "O'life Olive Oil",
    categoryId: 'cat-olive',
    mainImage: '/src/assets/images/oil.jpg',
    status: 'published',
  });
  assert.equal(valid.valid, true);
});

test('countMediaUsage detects references across products, categories, and brands', () => {
  assert.equal(countMediaUsage('/src/assets/images/oil.jpg', mockProducts, mockCategories, mockBrands), 4);
  assert.equal(countMediaUsage('/uploads/unused.jpg', mockProducts, mockCategories, mockBrands), 0);
});
