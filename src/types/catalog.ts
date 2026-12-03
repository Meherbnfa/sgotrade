export type ProductVisibility = 'published' | 'hidden';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  logoUrl: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TechnicalSpec {
  label: string;
  value: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  reference: string;
  brandId: string | null;
  categoryId: string;
  shortDescription: string;
  detailedDescription: string;
  technicalSpecs: TechnicalSpec[];
  originCountry: string;
  weightOrVolume: string;
  packaging: string;
  mainImage: string;
  galleryImages: string[];
  featured: boolean;
  status: ProductVisibility;
  metaTitle: string;
  metaDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  uploadedAt: string;
}

export interface B2BInquiry {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  country: string;
  productId?: number | null;
  productName?: string;
  message: string;
  status: 'new' | 'reviewed' | 'quoted';
  createdAt: string;
}

export interface DashboardMetrics {
  totalProducts: number;
  publishedProducts: number;
  hiddenProducts: number;
  totalCategories: number;
  totalBrands: number;
  featuredProducts: number;
}

export interface PublicCatalogResponse {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  metrics: {
    publishedCount: number;
    categoryCount: number;
    brandCount: number;
    featuredCount: number;
  };
}
