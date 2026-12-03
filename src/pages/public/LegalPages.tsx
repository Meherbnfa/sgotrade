import { useApp } from '../../context/AppContext';

export function LegalNoticePage() {
  const { t } = useApp();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 space-y-8">
      <div className="space-y-2 border-b border-[#EAE2D3] pb-6">
        <div className="text-[11px] font-bold tracking-[0.18em] text-[#A67C35]">
          {t.legalComplianceEyebrow}
        </div>
        <h1 className="font-display text-3xl font-bold text-[#0B2240]">{t.legalNotice}</h1>
      </div>

      <div className="bg-white border border-[#EAE2D3] rounded-2xl p-7 sm:p-9 space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B2240]">{t.publisherInfoTitle}</h2>
          <p>
            <strong>www.sgotrade.com</strong> — <strong>Sterling Group Overseas</strong>
          </p>
          <p>
            <strong>{t.hqAddressLabel}:</strong> Office B2, 17 Cercle des Bureaux, Centre Urbain
            Nord, El Menzah, Tunis 1082, Tunisia.
          </p>
          <p>
            <strong>{t.profEmailLabel}:</strong> ceo@sgotrade.com ·{' '}
            <strong>{t.tunisiaLabel}:</strong> <span dir="ltr">+216 26 170 771</span> ·{' '}
            <strong>UAE:</strong> <span dir="ltr">+971 50 355 1980</span>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B2240]">
            {t.intellectualPropTitle}
          </h2>
          <p>{t.intellectualPropDesc}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B2240]">{t.b2bTermsTitle}</h2>
          <p>{t.b2bTermsDesc}</p>
        </section>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  const { t } = useApp();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 space-y-8">
      <div className="space-y-2 border-b border-[#EAE2D3] pb-6">
        <div className="text-[11px] font-bold tracking-[0.18em] text-[#A67C35]">
          {t.dataProtectionEyebrow}
        </div>
        <h1 className="font-display text-3xl font-bold text-[#0B2240]">{t.privacyPolicy}</h1>
      </div>

      <div className="bg-white border border-[#EAE2D3] rounded-2xl p-7 sm:p-9 space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B2240]">{t.infoCollectTitle}</h2>
          <p>{t.infoCollectDesc}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B2240]">{t.useSecurityTitle}</h2>
          <p>{t.useSecurityDesc}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0B2240]">{t.yourRightsTitle}</h2>
          <p>
            {t.yourRightsPrefix}{' '}
            <a href="mailto:ceo@sgotrade.com" className="text-[#0B2240] font-semibold underline">
              ceo@sgotrade.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
