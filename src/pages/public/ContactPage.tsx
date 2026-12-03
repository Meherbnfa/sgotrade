import { Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const WHATSAPP_TUNISIA = '21626170771';
const WHATSAPP_UAE = '971503551980';

export function ContactPage() {
  const { t } = useApp();

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-8 space-y-12">
      {/* Banner */}
      <div className="bg-[#081B33] text-white rounded-2xl p-8 sm:p-12 border border-[#CFA355]/30 space-y-3">
        <div className="text-[11px] font-bold tracking-[0.18em] text-[#CFA355]">
          {t.contactEyebrow}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
          {t.contactTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl">{t.contactSubtitle}</p>
      </div>

      {/* Official Coordinates & Social Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-[#EAE2D3] rounded-2xl p-7 sm:p-9 space-y-6">
          <h2 className="font-display text-xl font-bold text-[#0B2240]">
            {t.officialDetailsTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#A67C35] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-[#0B2240]">{t.hqAddressLabel}</div>
                <div>
                  Office B2, 17 Cercle des Bureaux, Centre Urbain Nord, El Menzah, Tunis 1082,
                  Tunisia
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#A67C35] mt-0.5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <div className="font-semibold text-[#0B2240]">{t.directPhonesLabel}</div>
                <div>
                  {t.tunisiaLabel}:{' '}
                  <a
                    href="tel:+21626170771"
                    dir="ltr"
                    className="font-semibold text-[#0B2240] hover:text-[#A67C35] tabular-nums"
                  >
                    +216 26 170 771
                  </a>
                </div>
                <div>
                  {t.uaeLabel}:{' '}
                  <a
                    href="tel:+971503551980"
                    dir="ltr"
                    className="font-semibold text-[#0B2240] hover:text-[#A67C35] tabular-nums"
                  >
                    +971 50 355 1980
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#A67C35] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-[#0B2240]">{t.profEmailLabel}</div>
                <a
                  href="mailto:ceo@sgotrade.com"
                  className="font-medium text-[#0B2240] hover:text-[#A67C35] break-all"
                >
                  ceo@sgotrade.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Globe className="w-5 h-5 text-[#A67C35] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <div className="font-semibold text-[#0B2240]">{t.officialWebLabel}</div>
                <div className="text-slate-600">www.sgotrade.com</div>
              </div>
            </div>
          </div>

          {/* Direct Action Buttons */}
          <div className="pt-2 border-t border-[#F2ECE0] flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${WHATSAPP_TUNISIA}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.whatsappTunisiaBtn}</span>
            </a>
            <a
              href={`https://wa.me/${WHATSAPP_UAE}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.whatsappUaeBtn}</span>
            </a>
          </div>
        </div>

        {/* Social Networks */}
        <div className="lg:col-span-4 bg-white border border-[#EAE2D3] rounded-2xl p-7 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B2240]">{t.socialMediaTitle}</h2>
          <p className="text-xs text-slate-600 leading-relaxed">{t.connectWithUsDesc}</p>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-lg bg-[#F6F1E7] text-xs font-semibold text-[#0B2240] hover:bg-[#081B33] hover:text-white transition-colors"
            >
              Facebook
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-lg bg-[#F6F1E7] text-xs font-semibold text-[#0B2240] hover:bg-[#081B33] hover:text-white transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://www.tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-lg bg-[#F6F1E7] text-xs font-semibold text-[#0B2240] hover:bg-[#081B33] hover:text-white transition-colors"
            >
              TikTok
            </a>
          </div>
        </div>
      </div>

      {/* Google Maps Location */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#0B2240]">{t.mapsTitle}</h2>
          <a
            href="https://maps.google.com/?q=Centre+Urbain+Nord,+El+Menzah,+Tunis+1082,+Tunisia"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#A67C35] hover:text-[#0B2240]"
          >
            {t.openInMaps}
          </a>
        </div>
        <div className="rounded-2xl overflow-hidden border border-[#EAE2D3] bg-[#F6F1E7] h-[340px]">
          <iframe
            title="Sterling Group Overseas Tunis Headquarters Map"
            src="https://maps.google.com/maps?q=Centre+Urbain+Nord,+El+Menzah,+Tunis+1082,+Tunisia&t=&z=14&ie=UTF8&iwloc=&output=embed"
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}
