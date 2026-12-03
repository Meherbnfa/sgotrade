import { ArrowRight, CheckCircle2, Compass, Globe2, Shield, Target } from 'lucide-react';
import { SafeImage } from '../../components/common/SafeImage';
import { SGO_LOGO_URL } from '../../components/public/PublicHeader';
import { useApp } from '../../context/AppContext';
import { translateBrandDescription } from '../../i18n';

const PORT_IMAGE = '/src/assets/images/activity_port_warehousing_1795296330727.jpg';

export function AboutPage() {
  const { catalog, navigate, language, t } = useApp();

  const values = [
    {
      icon: Shield,
      title: t.value1Title,
      description: t.value1Desc,
    },
    {
      icon: Globe2,
      title: t.value2Title,
      description: t.value2Desc,
    },
    {
      icon: CheckCircle2,
      title: t.value3Title,
      description: t.value3Desc,
    },
  ];

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-8 space-y-16">
      {/* Header Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-2xl p-8 sm:p-12 border border-[#EAE2D3] shadow-xs">
        <div className="lg:col-span-7 space-y-5">
          <div className="text-[11px] font-bold tracking-[0.18em] text-[#A67C35]">
            {t.aboutEyebrow}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0B2240] leading-tight [text-wrap:balance]">
            {t.tagline}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{t.aboutP1}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-sm font-bold hover:brightness-105 transition-all"
            >
              <span>{t.exploreOurCatalogBtn}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#EAE2D3] bg-[#FBF9F4] text-[#0B2240] text-sm font-semibold hover:border-[#0B2240] transition-colors"
            >
              <span>{t.contactOurTeamBtn}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <div className="bg-[#FBF9F4] rounded-2xl p-8 border border-[#EAE2D3] flex flex-col items-center text-center space-y-4 max-w-sm w-full">
            <img
              src={SGO_LOGO_URL}
              alt="Sterling Group Overseas Official Crest"
              referrerPolicy="no-referrer"
              className="w-44 h-44 rounded-full object-cover border-2 border-[#CFA355]"
            />
            <div className="text-xs text-slate-600">{t.hqCaption}</div>
          </div>
        </div>
      </section>

      {/* History & Commercial Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
        <div className="rounded-2xl overflow-hidden border border-[#EAE2D3] min-h-[300px]">
          <SafeImage
            src={PORT_IMAGE}
            alt="Sterling Group Overseas export terminal and warehouse operations"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2240]">
              {t.historyTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t.historyP1}</p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t.historyP2}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-5 rounded-xl bg-white border border-[#EAE2D3] space-y-2">
              <div className="flex items-center gap-2 text-[#0B2240] font-display font-bold text-sm">
                <Target className="w-4 h-4 text-[#CFA355]" aria-hidden="true" />
                <span>{t.missionTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{t.missionDesc}</p>
            </div>
            <div className="p-5 rounded-xl bg-white border border-[#EAE2D3] space-y-2">
              <div className="flex items-center gap-2 text-[#0B2240] font-display font-bold text-sm">
                <Compass className="w-4 h-4 text-[#CFA355]" aria-hidden="true" />
                <span>{t.visionTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{t.visionDesc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="space-y-8">
        <div className="max-w-xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2240]">
            {t.valuesTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">{t.valuesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="bg-white border border-[#EAE2D3] rounded-2xl p-7 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#081B33] text-[#CFA355] flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B2240]">{val.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{val.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Commercialized Brands */}
      <section className="bg-[#081B33] text-white rounded-2xl p-8 sm:p-12 border border-[#CFA355]/30 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {t.brandsSectionTitle}
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">{t.brandsSectionIntro}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#CFA355] text-[#081B33] text-xs font-bold hover:bg-[#dcb468] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.browseProductsBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {catalog.brands.map((brand) => (
            <div
              key={brand.id}
              className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-white shrink-0">
                  <SafeImage
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{brand.name}</h3>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {translateBrandDescription(language, brand.id, brand.description)}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/products?brand=${encodeURIComponent(brand.id)}`)}
                className="text-xs font-semibold text-[#CFA355] hover:text-white inline-flex items-center gap-1.5"
              >
                <span>{t.viewBrandCatalog}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
