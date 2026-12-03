export type LanguageCode =
  | 'en'
  | 'fr'
  | 'ar'
  | 'es'
  | 'de'
  | 'it'
  | 'pt'
  | 'tr'
  | 'nl'
  | 'ru'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'pl'
  | 'el'
  | 'sv'
  | 'ro'
  | 'uk'
  | 'hi'
  | 'id'
  | 'vi'
  | 'th'
  | 'fa'
  | 'ur';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  rtl?: boolean;
}

export interface TranslationKeys {
  // Header & Navigation
  topUtilityExport: string;
  topUtilityDelivery: string;
  topUtilitySolutions: string;
  adminLabel: string;
  adminBackOfficeLabel: string;
  languageButtonLabel: string;
  languageSearchPlaceholder: string;
  languageNoMatch: string;
  tagline: string;
  navHome: string;
  navProducts: string;
  navAbout: string;
  navContact: string;
  savedLabel: string;

  // Hero & Home
  heroSlide1Kicker: string;
  heroSlide1Title: string;
  heroSlide1Subtitle: string;
  heroSlide2Kicker: string;
  heroSlide2Title: string;
  heroSlide2Subtitle: string;
  heroSlide3Kicker: string;
  heroSlide3Title: string;
  heroSlide3Subtitle: string;
  exploreProductsBtn: string;
  contactUsBtn: string;
  searchPlaceholder: string;
  searchBtn: string;
  pillarExport: string;
  pillarQuality: string;
  pillarSelection: string;
  pillarSupport: string;
  ourCategoriesEyebrow: string;
  ourCategoriesTitle: string;
  featuredEyebrow: string;
  featuredTitle: string;
  viewAllProducts: string;
  noPublishedProducts: string;
  openFullCatalog: string;
  portfolioEyebrow: string;
  ourBrandsTitle: string;
  viewAllBrands: string;

  // Product Card & Catalog
  viewDetailsBtn: string;
  catalogEyebrow: string;
  catalogTitle: string;
  catalogSubtitle: string;
  showingPrefix: string;
  publishedSingular: string;
  publishedPlural: string;
  searchProductLabel: string;
  searchProductPlaceholder: string;
  categoryLabel: string;
  allCategories: string;
  brandLabel: string;
  allBrands: string;
  resetBtn: string;
  noMatchingTitle: string;
  noMatchingSubtitle: string;
  showAllPublished: string;
  previousBtn: string;
  nextBtn: string;

  // Product Detail
  productUnavailableTitle: string;
  productUnavailableDesc: string;
  backToCatalog: string;
  weightVolumeLabel: string;
  originCountryLabel: string;
  exportPackagingLabel: string;
  whatsappTradeDesk: string;
  detailedOverviewTitle: string;
  technicalSpecsTitle: string;
  similarProductsTitle: string;
  viewFullCatalog: string;

  // About Us
  aboutEyebrow: string;
  aboutP1: string;
  exploreOurCatalogBtn: string;
  contactOurTeamBtn: string;
  hqCaption: string;
  historyTitle: string;
  historyP1: string;
  historyP2: string;
  missionTitle: string;
  missionDesc: string;
  visionTitle: string;
  visionDesc: string;
  valuesTitle: string;
  valuesSubtitle: string;
  value1Title: string;
  value1Desc: string;
  value2Title: string;
  value2Desc: string;
  value3Title: string;
  value3Desc: string;
  brandsSectionTitle: string;
  brandsSectionIntro: string;
  browseProductsBtn: string;
  viewBrandCatalog: string;

  // Contact Us
  contactEyebrow: string;
  contactTitle: string;
  contactSubtitle: string;
  officialDetailsTitle: string;
  hqAddressLabel: string;
  directPhonesLabel: string;
  tunisiaLabel: string;
  uaeLabel: string;
  profEmailLabel: string;
  officialWebLabel: string;
  callTunisiaBtn: string;
  whatsappDirectBtn: string;
  sendEmailBtn: string;
  socialMediaTitle: string;
  sendInquiryTitle: string;
  sendInquirySubtitle: string;
  inquirySuccessTitle: string;
  inquirySuccessDesc: string;
  companyLabel: string;
  companyPlaceholder: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  businessEmailLabel: string;
  phoneWhatsappLabel: string;
  destinationMarketLabel: string;
  destinationPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  sendingInquiry: string;
  sendInquiryBtn: string;
  whatsappTunisiaBtn: string;
  whatsappUaeBtn: string;
  whatsappPromptDesc: string;
  copyMessageBtn: string;
  copiedMessageBtn: string;
  mapsTitle: string;
  openInMaps: string;

  // Footer
  footerPresentation: string;
  quickLinksTitle: string;
  ourProductsLink: string;
  contactUsLink: string;
  globalOfficesTitle: string;
  connectWithUsTitle: string;
  connectWithUsDesc: string;
  copyrightText: string;
  legalNotice: string;
  privacyPolicy: string;

  // Legal Pages
  legalComplianceEyebrow: string;
  publisherInfoTitle: string;
  intellectualPropTitle: string;
  intellectualPropDesc: string;
  b2bTermsTitle: string;
  b2bTermsDesc: string;
  dataProtectionEyebrow: string;
  infoCollectTitle: string;
  infoCollectDesc: string;
  useSecurityTitle: string;
  useSecurityDesc: string;
  yourRightsTitle: string;
  yourRightsPrefix: string;
}
