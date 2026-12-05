import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import type { B2BInquiry, Brand, Category, MediaAsset, Product } from '../src/types/catalog';

export interface AdminCredentialRecord {
  username: string;
  passwordHash: string;
  claimedAt: string;
}

export interface DatabaseSchema {
  seedInitialized?: boolean;
  nextProductId: number;
  adminCredential: AdminCredentialRecord | null;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  media: MediaAsset[];
  inquiries: B2BInquiry[];
}

export type StorageBackend = 'postgres' | 'disk' | 'local';

export interface StorageStatus {
  backend: StorageBackend;
  persistent: boolean;
}

const DEFAULT_LOCAL_DATA_DIR = path.resolve(process.cwd(), 'data');
const DEFAULT_LOCAL_DB_PATH = path.resolve(DEFAULT_LOCAL_DATA_DIR, 'sgo-database.json');
const DEFAULT_LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

function resolveCustomDataDir(): string | null {
  const raw = process.env.SGO_DATA_DIR?.trim() || process.env.DATA_DIR?.trim() || '';
  return raw ? path.resolve(raw) : null;
}

const CUSTOM_DATA_DIR = resolveCustomDataDir();
export const DATA_DIR = CUSTOM_DATA_DIR || DEFAULT_LOCAL_DATA_DIR;
export const DB_PATH = path.resolve(DATA_DIR, 'sgo-database.json');
export const UPLOADS_DIR = CUSTOM_DATA_DIR
  ? path.resolve(DATA_DIR, 'uploads')
  : DEFAULT_LOCAL_UPLOADS_DIR;

const DATABASE_URL = process.env.DATABASE_URL?.trim() || '';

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
    seedInitialized: true,
    nextProductId: 1009,
    adminCredential: null,
    categories,
    brands,
    products,
    media,
    inquiries,
  };
}

function normalizeSchema(raw: unknown): DatabaseSchema {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Database payload is invalid.');
  }
  const obj = raw as Partial<DatabaseSchema>;
  const products = Array.isArray(obj.products) ? obj.products : [];
  const maxProductId = products.reduce(
    (max, item) => (typeof item?.id === 'number' && item.id > max ? item.id : max),
    1000,
  );
  return {
    seedInitialized: true,
    nextProductId:
      typeof obj.nextProductId === 'number' && obj.nextProductId > maxProductId
        ? obj.nextProductId
        : maxProductId + 1,
    adminCredential: obj.adminCredential ?? null,
    categories: Array.isArray(obj.categories) ? obj.categories : [],
    brands: Array.isArray(obj.brands) ? obj.brands : [],
    products,
    media: Array.isArray(obj.media) ? obj.media : [],
    inquiries: Array.isArray(obj.inquiries) ? obj.inquiries : [],
  };
}

let pgPool: Pool | null = null;
let initPromise: Promise<void> | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function getStorageStatusInternal(): StorageStatus {
  if (DATABASE_URL) {
    return { backend: 'postgres', persistent: true };
  }
  if (CUSTOM_DATA_DIR) {
    return { backend: 'disk', persistent: true };
  }
  return { backend: 'local', persistent: false };
}

export function getStorageStatus(): StorageStatus {
  return getStorageStatusInternal();
}

function createPgPool(): Pool {
  const isLocalHost =
    /\/\/[^/]*@(localhost|127\.0\.0\.1)(:|\/)/i.test(DATABASE_URL) ||
    /sslmode=disable/i.test(DATABASE_URL);
  return new Pool({
    connectionString: DATABASE_URL,
    ssl: isLocalHost ? false : { rejectUnauthorized: false },
    max: 5,
  });
}

export function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readExistingLocalSeedFile(): DatabaseSchema | null {
  const candidates = [DB_PATH, DEFAULT_LOCAL_DB_PATH];
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    try {
      const raw = fs.readFileSync(candidate, 'utf8');
      return normalizeSchema(JSON.parse(raw));
    } catch {
      // Ignore unreadable candidate file and continue
    }
  }
  return null;
}

function writeLocalAtomic(db: DatabaseSchema): void {
  ensureDirectories();
  const payload = normalizeSchema(db);
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

async function initPostgresDatabase(): Promise<void> {
  if (!pgPool) {
    pgPool = createPgPool();
  }
  await pgPool.query(`
    CREATE TABLE IF NOT EXISTS sgo_state (
      id TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pgPool.query(`
    CREATE TABLE IF NOT EXISTS sgo_media_files (
      filename TEXT PRIMARY KEY,
      mime_type TEXT NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const existing = await pgPool.query<{ payload: unknown }>(
    'SELECT payload FROM sgo_state WHERE id = $1',
    ['main'],
  );

  // Only seed on true first boot when sgo_state has no 'main' row.
  // Respects every future edit and deletion (even an empty catalog).
  if (existing.rows.length === 0) {
    const initial = readExistingLocalSeedFile() || createSeedDatabase();
    await pgPool.query(
      `INSERT INTO sgo_state (id, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO NOTHING`,
      ['main', JSON.stringify(initial)],
    );
  }

  // Migrate any bundled local uploads once if missing in PostgreSQL
  const uploadDirs = Array.from(new Set([UPLOADS_DIR, DEFAULT_LOCAL_UPLOADS_DIR]));
  for (const dir of uploadDirs) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      if (!fs.statSync(fullPath).isFile()) continue;
      const ext = path.extname(file).toLowerCase();
      const mime =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      const buf = fs.readFileSync(fullPath);
      await pgPool.query(
        `INSERT INTO sgo_media_files (filename, mime_type, data)
         VALUES ($1, $2, $3)
         ON CONFLICT (filename) DO NOTHING`,
        [file, mime, buf],
      );
    }
  }
}

function initLocalDiskDatabase(): void {
  ensureDirectories();
  if (!fs.existsSync(DB_PATH)) {
    const initial =
      CUSTOM_DATA_DIR && fs.existsSync(DEFAULT_LOCAL_DB_PATH)
        ? readExistingLocalSeedFile() || createSeedDatabase()
        : createSeedDatabase();
    writeLocalAtomic(initial);
  }
}

export async function initDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      if (DATABASE_URL) {
        await initPostgresDatabase();
      } else {
        initLocalDiskDatabase();
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
}

export async function loadDatabase(): Promise<DatabaseSchema> {
  await initDatabase();

  if (DATABASE_URL && pgPool) {
    const res = await pgPool.query<{ payload: unknown }>(
      'SELECT payload FROM sgo_state WHERE id = $1',
      ['main'],
    );
    if (res.rows.length === 0) {
      throw new Error('Persistent database state record is missing.');
    }
    return normalizeSchema(res.rows[0].payload);
  }

  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return normalizeSchema(JSON.parse(raw));
}

export async function saveDatabase(db: DatabaseSchema): Promise<void> {
  await initDatabase();
  const normalized = normalizeSchema(db);

  if (DATABASE_URL && pgPool) {
    await pgPool.query(
      `INSERT INTO sgo_state (id, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id)
       DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      ['main', JSON.stringify(normalized)],
    );
    return;
  }

  writeLocalAtomic(normalized);
}

/**
 * Serializes read -> mutate -> save operations so concurrent admin edits/deletions
 * never overwrite each other and HTTP handlers only confirm after durable persistence.
 */
export async function mutateDatabase<T>(
  mutator: (db: DatabaseSchema) => Promise<T> | T,
): Promise<T> {
  let result!: T;
  const run = async () => {
    const db = await loadDatabase();
    result = await mutator(db);
    await saveDatabase(db);
  };
  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => undefined);
  await next;
  return result;
}

export async function saveUploadedMediaFile(
  filename: string,
  mimeType: string,
  buffer: Buffer,
): Promise<void> {
  await initDatabase();
  const safeName = path.basename(filename);

  if (DATABASE_URL && pgPool) {
    await pgPool.query(
      `INSERT INTO sgo_media_files (filename, mime_type, data)
       VALUES ($1, $2, $3)
       ON CONFLICT (filename)
       DO UPDATE SET mime_type = EXCLUDED.mime_type, data = EXCLUDED.data`,
      [safeName, mimeType, buffer],
    );
  }

  try {
    ensureDirectories();
    const resolvedPath = path.resolve(UPLOADS_DIR, safeName);
    if (resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      fs.writeFileSync(resolvedPath, buffer);
    }
  } catch {
    // When PostgreSQL is active, local disk cache write failure is non-fatal
    if (!DATABASE_URL) {
      throw new Error('Unable to save uploaded media to disk.');
    }
  }
}

export async function getUploadedMediaFile(
  filename: string,
): Promise<{ mimeType: string; data: Buffer } | null> {
  const safeName = path.basename(filename);
  const candidateDirs = Array.from(new Set([UPLOADS_DIR, DEFAULT_LOCAL_UPLOADS_DIR]));
  for (const dir of candidateDirs) {
    const resolved = path.resolve(dir, safeName);
    if (resolved.startsWith(dir + path.sep) && fs.existsSync(resolved)) {
      const ext = path.extname(safeName).toLowerCase();
      const mimeType =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      return { mimeType, data: fs.readFileSync(resolved) };
    }
  }

  if (DATABASE_URL && pgPool) {
    await initDatabase();
    const res = await pgPool.query<{ mime_type: string; data: Buffer }>(
      'SELECT mime_type, data FROM sgo_media_files WHERE filename = $1',
      [safeName],
    );
    if (res.rows.length > 0) {
      return {
        mimeType: res.rows[0].mime_type,
        data: Buffer.from(res.rows[0].data),
      };
    }
  }

  return null;
}

export async function deleteUploadedMediaFile(filename: string): Promise<void> {
  const safeName = path.basename(filename);

  if (DATABASE_URL && pgPool) {
    await initDatabase();
    await pgPool.query('DELETE FROM sgo_media_files WHERE filename = $1', [safeName]);
  }

  const candidateDirs = Array.from(new Set([UPLOADS_DIR, DEFAULT_LOCAL_UPLOADS_DIR]));
  for (const dir of candidateDirs) {
    const resolved = path.resolve(dir, safeName);
    if (resolved.startsWith(dir + path.sep) && fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  }
}

export interface CatalogBackupPayload {
  version: number;
  exportedAt: string;
  nextProductId: number;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  media: MediaAsset[];
}

export async function exportCatalogBackup(): Promise<CatalogBackupPayload> {
  const db = await loadDatabase();
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    nextProductId: db.nextProductId,
    categories: db.categories,
    brands: db.brands,
    products: db.products,
    media: db.media,
  };
}

export async function importCatalogBackup(raw: unknown): Promise<{
  productsCount: number;
  categoriesCount: number;
  brandsCount: number;
}> {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid backup JSON payload.');
  }
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.products) || !Array.isArray(obj.categories) || !Array.isArray(obj.brands)) {
    throw new Error('Backup JSON must include categories, brands, and products arrays.');
  }

  const incomingCategories = obj.categories as Category[];
  const incomingBrands = obj.brands as Brand[];
  const incomingProducts = obj.products as Product[];
  const incomingMedia = Array.isArray(obj.media) ? (obj.media as MediaAsset[]) : null;

  return mutateDatabase((db) => {
    db.categories = incomingCategories;
    db.brands = incomingBrands;
    db.products = incomingProducts;
    if (incomingMedia) {
      db.media = incomingMedia;
    }
    const maxId = incomingProducts.reduce(
      (max, item) => (typeof item?.id === 'number' && item.id > max ? item.id : max),
      1000,
    );
    const providedNext = typeof obj.nextProductId === 'number' ? obj.nextProductId : maxId + 1;
    db.nextProductId = Math.max(providedNext, maxId + 1);
    db.seedInitialized = true;
    return {
      productsCount: db.products.length,
      categoriesCount: db.categories.length,
      brandsCount: db.brands.length,
    };
  });
}
