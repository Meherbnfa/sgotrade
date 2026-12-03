import type { LanguageCode } from './types';

const CATEGORY_MAP: Partial<Record<LanguageCode, Record<string, string>>> = {
  fr: {
    'cat-olive-oil': "Huile d'Olive & Condiments",
    'cat-gourmet-pantry': 'Épicerie Fine & Bio',
    'cat-dates-fruits': 'Dattes & Fruits Méditerranéens',
    'cat-bulk-supply': 'Vrac & Restauration (HORECA)',
  },
  ar: {
    'cat-olive-oil': 'زيت الزيتون والتوابل',
    'cat-gourmet-pantry': 'منتجات فاخرة وعضوية',
    'cat-dates-fruits': 'التمور والفواكه المتوسطية',
    'cat-bulk-supply': 'الجملة والضيافة والفنادق',
  },
  es: {
    'cat-olive-oil': 'Aceite de Oliva y Condimentos',
    'cat-gourmet-pantry': 'Despensa Gourmet y Orgánica',
    'cat-dates-fruits': 'Dátiles y Frutas Mediterráneas',
    'cat-bulk-supply': 'Granel y Hostelería',
  },
  de: {
    'cat-olive-oil': 'Olivenöl & Würzmittel',
    'cat-gourmet-pantry': 'Gourmet- & Bio-Feinkost',
    'cat-dates-fruits': 'Datteln & Mediterrane Früchte',
    'cat-bulk-supply': 'Großgebinde & Gastronomie',
  },
  it: {
    'cat-olive-oil': "Olio d'Oliva & Condimenti",
    'cat-gourmet-pantry': 'Dispensa Gourmet & Biologica',
    'cat-dates-fruits': 'Datteri & Frutta Mediterranea',
    'cat-bulk-supply': 'Ingrosso & Ristorazione',
  },
  pt: {
    'cat-olive-oil': 'Azeite de Oliva e Condimentos',
    'cat-gourmet-pantry': 'Mercearia Gourmet e Orgânica',
    'cat-dates-fruits': 'Tâmaras e Frutas Mediterrâneas',
    'cat-bulk-supply': 'Granel e Foodservice',
  },
  tr: {
    'cat-olive-oil': 'Zeytinyağı ve Çeşniler',
    'cat-gourmet-pantry': 'Gurme ve Organik Ürünler',
    'cat-dates-fruits': 'Hurma ve Akdeniz Meyveleri',
    'cat-bulk-supply': 'Toptan ve HORECA Tedariki',
  },
  ru: {
    'cat-olive-oil': 'Оливковое масло и приправы',
    'cat-gourmet-pantry': 'Гурмэ и органические продукты',
    'cat-dates-fruits': 'Финики и средиземноморские фрукты',
    'cat-bulk-supply': 'Оптовые поставки и HoReCa',
  },
  zh: {
    'cat-olive-oil': '橄榄油与调味品',
    'cat-gourmet-pantry': '精选有机食品',
    'cat-dates-fruits': '椰枣与地中海水果',
    'cat-bulk-supply': '大宗散装与餐饮供应',
  },
};

const BRAND_DESC_MAP: Partial<Record<LanguageCode, Record<string, string>>> = {
  fr: {
    'brand-olife':
      "Marque gastronomique phare de Sterling Group Overseas dédiée à l'huile d'olive vierge extra, au miel sauvage et aux produits naturels.",
    'brand-sterling-select':
      'Sélection de récoltes méditerranéennes d’exception incluant les dattes Deglet Nour royales et coffrets d’exportation.',
    'brand-medtrade-pro':
      'Conditionnement B2B industriel, formats HORECA et consolidation conteneurisée vers les marchés EMEA et CCG.',
  },
  ar: {
    'brand-olife':
      'العلامة الغذائية الرائدة لشركة Sterling Group Overseas المتخصصة في زيت الزيتون البكر الممتاز والعسل الطبيعي والمنتجات العضوية.',
    'brand-sterling-select':
      'تشكيلة مختارة من المحاصيل المتوسطية بما في ذلك تمور دقلة نور الملكية وعبوات التصدير الفاخرة.',
    'brand-medtrade-pro':
      'حلول التعبئة الصناعية وعبوات الضيافة والفنادق وتجميع الحاويات للأسواق الدولية.',
  },
  es: {
    'brand-olife':
      'Marca insignia gourmet de Sterling Group Overseas dedicada al aceite de oliva virgen extra, miel silvestre y despensa natural.',
    'brand-sterling-select':
      'Cosechas mediterráneas selectas que incluyen dátiles Deglet Nour reales y surtidos para exportación.',
    'brand-medtrade-pro':
      'Embalaje industrial B2B, envases a granel HORECA y consolidación de contenedores para exportación.',
  },
};

export function translateCategoryName(lang: LanguageCode, categoryId: string, fallback: string): string {
  return CATEGORY_MAP[lang]?.[categoryId] || fallback;
}

export function translateBrandDescription(lang: LanguageCode, brandId: string, fallback: string): string {
  return BRAND_DESC_MAP[lang]?.[brandId] || fallback;
}
