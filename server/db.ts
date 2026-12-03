import fs from 'node:fs';
import path from 'node:path';
import type { B2BInquiry, Brand, Category, MediaAsset, Product } from '../src/types/catalog';

export interface AdminCredentialRecord {
  username: string;
  passwordHash: string;
  claimedAt: string;
}

export interface DatabaseSchema {
  nextProductId: number;
  adminCredential: AdminCredentialRecord | null;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  media: MediaAsset[];
  inquiries: B2BInquiry[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'sgo-database.json');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

const SEED_NOW = '2026-11-21T09:00:00.000Z';

function createSeedDatabase(): DatabaseSchema {
  const categories: Category[] = [
    {
      id: 'cat-olive-oil',
      name: 'Olive Oil & Condiments',
      slug: 'olive-oil-condiments',
      description: 'Cold-pressed Mediterranean extra virgin olive oils, infused oils, and wholesale foodservice tins.',
      imageUrl: '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 'cat-gourmet-pantry',
      name: 'Gourmet & Organic Pantry',
      slug: 'gourmet-organic-pantry',
      description: 'Artisanal Mediterranean wildflower honey, specialty preserves, and natural organic retail lines.',
      imageUrl: '/src/assets/images/product_olife_organic_honey_1795296330295.jpg',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 'cat-dates-fruits',
      name: 'Dates & Mediterranean Fruits',
      slug: 'dates-mediterranean-fruits',
      description: 'Export-grade Tunisian Deglet Nour dates packed for international retail and bulk distribution.',
      imageUrl: '/src/assets/images/product_mediterranean_dates_1795296330075.jpg',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 'cat-bulk-supply',
      name: 'Bulk & Foodservice Supply',
      slug: 'bulk-foodservice-supply',
      description: 'Export-ready Euro-pallet shipments, 5L/20L stainless tins, and private-label wholesale solutions.',
      imageUrl: '/src/assets/images/product_industrial_packaging_1795296330416.jpg',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
  ];

  const brands: Brand[] = [
    {
      id: 'brand-olife',
      name: "O'life",
      slug: 'olife',
      description:
        "Flagship Mediterranean gourmet brand of Sterling Group Overseas, dedicated to single-origin extra virgin olive oil, raw wildflower honey, and certified natural pantry exports.",
      logoUrl: '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
      featured: true,
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 'brand-sterling-select',
      name: 'Sterling Select',
      slug: 'sterling-select',
      description:
        'Curated North African and Mediterranean agricultural harvests including royal-grade Deglet Nour dates and fine retail gift assortments.',
      logoUrl: '/src/assets/images/product_mediterranean_dates_1795296330075.jpg',
      featured: true,
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 'brand-medtrade-pro',
      name: 'MedTrade Pro',
      slug: 'medtrade-pro',
      description:
        'Industrial B2B wholesale packaging, HORECA bulk containers, and containerized export consolidation across EMEA and GCC corridors.',
      logoUrl: '/src/assets/images/product_industrial_packaging_1795296330416.jpg',
      featured: true,
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
  ];

  const products: Product[] = [
    {
      id: 1001,
      name: "O'life Extra Virgin Olive Oil — Reserve 750ml",
      slug: 'olife-extra-virgin-olive-oil-reserve-750ml',
      reference: 'OL-EVOO-750R',
      brandId: 'brand-olife',
      categoryId: 'cat-olive-oil',
      shortDescription: 'First cold-pressed Mediterranean extra virgin olive oil bottled in UV-protected emerald glass.',
      detailedDescription:
        "Harvested at optimal ripeness and cold-extracted within four hours of picking, O'life Reserve delivers balanced green-fruit aroma, low acidity (< 0.25%), and full international export traceability for specialty retailers and hospitality groups.",
      technicalSpecs: [
        { label: 'Free Acidity (Oleic)', value: '< 0.25%' },
        { label: 'Extraction Method', value: 'First Cold Extraction (< 24°C)' },
        { label: 'Peroxide Index', value: '< 10 mEq O2/kg' },
        { label: 'Shelf Life', value: '24 Months' },
        { label: 'Certifications', value: 'ISO 22000, HACCP, IOC Grade' },
      ],
      originCountry: 'Tunisia',
      weightOrVolume: '750 ml (25.4 fl oz)',
      packaging: '12 glass bottles per reinforced export carton · 60 cartons / Euro pallet',
      mainImage: '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
      galleryImages: [
        '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
        '/src/assets/images/product_industrial_packaging_1795296330416.jpg',
      ],
      featured: true,
      status: 'published',
      metaTitle: "O'life Extra Virgin Olive Oil Reserve 750ml | Sterling Group Overseas",
      metaDescription: "Wholesale export of O'life Reserve cold-pressed extra virgin olive oil in 750ml dark glass bottles.",
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 1002,
      name: "O'life Artisanal Wildflower Honey — 450g",
      slug: 'olife-artisanal-wildflower-honey-450g',
      reference: 'OL-HNY-450',
      brandId: 'brand-olife',
      categoryId: 'cat-gourmet-pantry',
      shortDescription: 'Unfiltered raw Mediterranean wildflower honey in tamper-sealed export glass jars.',
      detailedDescription:
        "Collected from highland Mediterranean flora free of synthetic pesticides, O'life Wildflower Honey preserves natural enzymes, floral pollen notes, and golden clarity suited for gourmet supermarkets and hotel breakfast programs.",
      technicalSpecs: [
        { label: 'Moisture Content', value: '< 17.5%' },
        { label: 'HMF Level', value: '< 15 mg/kg' },
        { label: 'Filtration', value: 'Coarse Raw Strained' },
        { label: 'Shelf Life', value: '36 Months' },
      ],
      originCountry: 'Mediterranean Region',
      weightOrVolume: '450 g net',
      packaging: '12 jars per export tray · Shrink-wrapped palletized loads',
      mainImage: '/src/assets/images/product_olife_organic_honey_1795296330295.jpg',
      galleryImages: [
        '/src/assets/images/product_olife_organic_honey_1795296330295.jpg',
      ],
      featured: true,
      status: 'published',
      metaTitle: "O'life Artisanal Wildflower Honey 450g | Wholesale Export",
      metaDescription: "Raw Mediterranean wildflower honey supplied in B2B export cartons by Sterling Group Overseas.",
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 1003,
      name: 'Sterling Select Deglet Nour Dates — Royal Gift Box 1kg',
      slug: 'sterling-select-deglet-nour-dates-royal-gift-box-1kg',
      reference: 'SG-DAT-1KGR',
      brandId: 'brand-sterling-select',
      categoryId: 'cat-dates-fruits',
      shortDescription: 'Hand-selected branched Deglet Nour dates in luxury navy and gold export presentation boxes.',
      detailedDescription:
        'Sourced directly from oasis groves in southern Tunisia, Sterling Select Royal Deglet Nour dates offer translucent amber flesh, natural caramel sweetness, and rigorous moisture control calibrated for European, GCC, and Asian retail shelves.',
      technicalSpecs: [
        { label: 'Grade', value: 'Extra / Royal Standard (UN/ECE)' },
        { label: 'Moisture Range', value: '20% – 24%' },
        { label: 'Treatment', value: '100% Natural, No Added Glucose' },
        { label: 'Storage Temp', value: '4°C – 10°C Controlled' },
      ],
      originCountry: 'Tunisia',
      weightOrVolume: '1 kg net',
      packaging: '10 rigid gift boxes per master export carton · 1,200 cartons / 20ft reefer',
      mainImage: '/src/assets/images/product_mediterranean_dates_1795296330075.jpg',
      galleryImages: [
        '/src/assets/images/product_mediterranean_dates_1795296330075.jpg',
      ],
      featured: true,
      status: 'published',
      metaTitle: 'Tunisian Deglet Nour Dates Royal Box 1kg | Sterling Group Overseas',
      metaDescription: 'Premium export Tunisian Deglet Nour dates in 1kg rigid boxes for international wholesale.',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 1004,
      name: "O'life Foodservice Extra Virgin Olive Oil — 5L & 20L Tin",
      slug: 'olife-foodservice-extra-virgin-olive-oil-5l-20l-tin',
      reference: 'OL-HORECA-20L',
      brandId: 'brand-olife',
      categoryId: 'cat-bulk-supply',
      shortDescription: 'Heavy-duty lithographed food-grade tins engineered for HORECA kitchens and regional bottlers.',
      detailedDescription:
        "Built for commercial kitchens, catering groups, and regional distributors, O'life 5L and 20L hermetically sealed tins protect extra virgin olive oil from light and oxygen during maritime transit across long-haul corridors.",
      technicalSpecs: [
        { label: 'Available Formats', value: '5 L and 20 L Food-Grade Tin' },
        { label: 'Free Acidity', value: '< 0.4%' },
        { label: 'Container Load (20ft FCL)', value: '960 x 20L Tins (Palletized)' },
        { label: 'Private Label Option', value: 'Available from 1x 20ft FCL' },
      ],
      originCountry: 'Tunisia',
      weightOrVolume: '5 L / 20 L',
      packaging: '4 x 5L tins per carton or standalone 20L UN-compliant export tins',
      mainImage: '/src/assets/images/product_industrial_packaging_1795296330416.jpg',
      galleryImages: [
        '/src/assets/images/product_industrial_packaging_1795296330416.jpg',
        '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
      ],
      featured: true,
      status: 'published',
      metaTitle: "O'life Bulk Olive Oil 5L & 20L Tins | B2B Wholesale",
      metaDescription: 'Bulk foodservice olive oil tins exported globally by Sterling Group Overseas.',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 1005,
      name: 'Sterling Select Loose Deglet Nour Dates — 5kg Bulk Carton',
      slug: 'sterling-select-loose-deglet-nour-dates-5kg-bulk-carton',
      reference: 'SG-DAT-5KGB',
      brandId: 'brand-sterling-select',
      categoryId: 'cat-dates-fruits',
      shortDescription: 'Sorted pitted or unpitted standard Deglet Nour dates for food manufacturing and repackers.',
      detailedDescription:
        'Calibrated for industrial bakeries, confectionery manufacturers, and wholesale market repackers. Uniform sizing and optical sorting ensure clean, reliable processing yield.',
      technicalSpecs: [
        { label: 'Format', value: 'Pitted or Natural on Stem' },
        { label: 'Caliber', value: '90 – 110 fruits / kg' },
        { label: 'Moisture', value: '18% – 22%' },
      ],
      originCountry: 'Tunisia',
      weightOrVolume: '5 kg net',
      packaging: 'Food-grade poly-lined 5 kg corrugated master carton',
      mainImage: '/src/assets/images/product_mediterranean_dates_1795296330075.jpg',
      galleryImages: [
        '/src/assets/images/product_mediterranean_dates_1795296330075.jpg',
      ],
      featured: false,
      status: 'published',
      metaTitle: 'Bulk Deglet Nour Dates 5kg | Sterling Select',
      metaDescription: 'Industrial 5kg bulk cartons of sorted Tunisian Deglet Nour dates.',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 1006,
      name: 'MedTrade Pro Consolidated Export Pallet — Mixed Pantry FCL',
      slug: 'medtrade-pro-consolidated-export-pallet-mixed-pantry-fcl',
      reference: 'MT-FCL-MIX01',
      brandId: 'brand-medtrade-pro',
      categoryId: 'cat-bulk-supply',
      shortDescription: 'Turnkey multi-SKU palletized export consolidation with full phytosanitary and EUR.1 documentation.',
      detailedDescription:
        'Designed for regional importers launching or expanding Mediterranean product lines. Combine olive oil, honey, and dates on heat-treated ISPM-15 Euro pallets with streamlined single-bill-of-lading customs clearance.',
      technicalSpecs: [
        { label: 'Pallet Standard', value: 'ISPM-15 Heat-Treated Euro Pallet' },
        { label: 'Incoterms Supported', value: 'EXW, FOB, CIF, CFR' },
        { label: 'Documentation', value: 'EUR.1, COO, Phytosanitary, COA' },
      ],
      originCountry: 'Tunisia / UAE Hub',
      weightOrVolume: '650 kg – 900 kg / Pallet',
      packaging: 'Stretch-wrapped & corner-guarded export pallets',
      mainImage: '/src/assets/images/activity_port_warehousing_1795296330727.jpg',
      galleryImages: [
        '/src/assets/images/activity_port_warehousing_1795296330727.jpg',
        '/src/assets/images/product_industrial_packaging_1795296330416.jpg',
      ],
      featured: false,
      status: 'published',
      metaTitle: 'MedTrade Pro Consolidated Export Pallet | Sterling Group Overseas',
      metaDescription: 'Multi-SKU export consolidation and customs documentation solutions.',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 1007,
      name: "O'life Organic Cold-Pressed Olive Oil — Family Bottle 1L",
      slug: 'olife-organic-cold-pressed-olive-oil-family-bottle-1l',
      reference: 'OL-ORG-1L',
      brandId: 'brand-olife',
      categoryId: 'cat-olive-oil',
      shortDescription: 'Certified organic extra virgin olive oil tailored for international supermarket chains.',
      detailedDescription:
        'Produced from rain-fed organic olive groves in central Tunisia, delivering crisp herbaceous notes and verified EU/USDA organic compliance for modern retail distribution.',
      technicalSpecs: [
        { label: 'Organic Standard', value: 'EU Organic / USDA NOP Eligible' },
        { label: 'Acidity', value: '< 0.3%' },
        { label: 'Bottle Material', value: 'Dark UV-Shielded Glass' },
      ],
      originCountry: 'Tunisia',
      weightOrVolume: '1000 ml (1 L)',
      packaging: '12 x 1L bottles per master carton',
      mainImage: '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
      galleryImages: [
        '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
      ],
      featured: false,
      status: 'published',
      metaTitle: "O'life Organic Extra Virgin Olive Oil 1L | Retail Export",
      metaDescription: 'Certified organic 1L extra virgin olive oil for international retail buyers.',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
    {
      id: 1008,
      name: "O'life Early Harvest Unfiltered Reserve — Draft Pre-Release",
      slug: 'olife-early-harvest-unfiltered-reserve-draft',
      reference: 'OL-EARLY-500',
      brandId: 'brand-olife',
      categoryId: 'cat-olive-oil',
      shortDescription: 'Limited October early-harvest unfiltered batch currently prepared in back-office.',
      detailedDescription:
        'High-polyphenol early-harvest olive oil batch scheduled for upcoming Q4 export release. Kept hidden in back-office until final laboratory COA approval.',
      technicalSpecs: [
        { label: 'Polyphenols', value: '> 450 mg/kg' },
        { label: 'Acidity', value: '< 0.18%' },
      ],
      originCountry: 'Tunisia',
      weightOrVolume: '500 ml',
      packaging: '6 gift bottles per case',
      mainImage: '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
      galleryImages: [],
      featured: false,
      status: 'hidden',
      metaTitle: '',
      metaDescription: '',
      createdAt: SEED_NOW,
      updatedAt: SEED_NOW,
    },
  ];

  const media: MediaAsset[] = [
    {
      id: 'media-logo-sgo',
      filename: 'sgo-official-logo.jfif',
      url: '/assets/aistudio/218a5850-cc79-4c69-9080-2e0e1aa6699f_bbb59f7e.jfif',
      mimeType: 'image/jpeg',
      sizeBytes: 184320,
      altText: 'Sterling Group Overseas Official Logo',
      uploadedAt: SEED_NOW,
    },
    {
      id: 'media-hero-ship',
      filename: 'hero_maritime_logistics.jpg',
      url: '/src/assets/images/hero_maritime_logistics_1795296330280.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 342100,
      altText: 'International container ship on ocean route',
      uploadedAt: SEED_NOW,
    },
    {
      id: 'media-port-hub',
      filename: 'activity_port_warehousing.jpg',
      url: '/src/assets/images/activity_port_warehousing_1795296330727.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 318400,
      altText: 'International logistics hub and seaport terminal',
      uploadedAt: SEED_NOW,
    },
    {
      id: 'media-olife-oil',
      filename: 'product_olife_olive_oil.jpg',
      url: '/src/assets/images/product_olife_olive_oil_1795296330487.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 245000,
      altText: "O'life Extra Virgin Olive Oil Bottle",
      uploadedAt: SEED_NOW,
    },
    {
      id: 'media-olife-honey',
      filename: 'product_olife_organic_honey.jpg',
      url: '/src/assets/images/product_olife_organic_honey_1795296330295.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 210500,
      altText: "O'life Wildflower Honey Jar",
      uploadedAt: SEED_NOW,
    },
    {
      id: 'media-dates-box',
      filename: 'product_mediterranean_dates.jpg',
      url: '/src/assets/images/product_mediterranean_dates_1795296330075.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 268900,
      altText: 'Tunisian Deglet Nour Dates Export Box',
      uploadedAt: SEED_NOW,
    },
    {
      id: 'media-bulk-tins',
      filename: 'product_industrial_packaging.jpg',
      url: '/src/assets/images/product_industrial_packaging_1795296330416.jpg',
      mimeType: 'image/jpeg',
      sizeBytes: 294200,
      altText: 'Wholesale Export Pallets and Olive Oil Tins',
      uploadedAt: SEED_NOW,
    },
  ];

  const inquiries: B2BInquiry[] = [
    {
      id: 'inq-101',
      companyName: 'Al Noor Gulf Food Trading LLC',
      contactName: 'Tariq Al Mansoori',
      email: 'procurement@alnoorgulf.example',
      phone: '+971 50 482 1104',
      country: 'United Arab Emirates',
      productId: 1001,
      productName: "O'life Extra Virgin Olive Oil — Reserve 750ml",
      message: 'Requesting CIF Jebel Ali quotation for 1x 20ft FCL mixed with 750ml bottles and 5L foodservice tins.',
      status: 'new',
      createdAt: SEED_NOW,
    },
  ];

  return {
    nextProductId: 1009,
    adminCredential: null,
    categories,
    brands,
    products,
    media,
    inquiries,
  };
}

let cachedDb: DatabaseSchema | null = null;

export function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function loadDatabase(): DatabaseSchema {
  if (cachedDb) {
    return cachedDb;
  }
  ensureDirectories();
  if (!fs.existsSync(DB_PATH)) {
    cachedDb = createSeedDatabase();
    saveDatabase(cachedDb);
    return cachedDb;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    cachedDb = parsed;
    return cachedDb;
  } catch {
    cachedDb = createSeedDatabase();
    saveDatabase(cachedDb);
    return cachedDb;
  }
}

export function saveDatabase(db: DatabaseSchema): void {
  ensureDirectories();
  const tmpPath = `${DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
  cachedDb = db;
}
