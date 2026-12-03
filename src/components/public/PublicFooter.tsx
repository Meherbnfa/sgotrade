import { Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SGO_LOGO_URL } from './PublicHeader';

export function PublicFooter() {
  const { navigate, t } = useApp();

  const go = (path: string) => (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      navigate(path);
    }
  };

  return (
    <footer className="bg-[#081B33] text-white mt-20 border-t border-[#CFA355]/30">
      {/* Main Footer Columns */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={SGO_LOGO_URL}
              alt="Sterling Group Overseas Emblem"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border-2 border-[#CFA355]"
            />
            <div>
              <div className="font-display font-bold text-base text-white">
                Sterling Group Overseas
              </div>
              <div className="font-display italic text-xs text-[#CFA355]">{t.tagline}</div>
            </div>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed max-w-xs">{t.footerPresentation}</p>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold text-white mb-4">
            {t.quickLinksTitle}
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li>
              <a href="/" onClick={go('/')} className="hover:text-[#CFA355] transition-colors">
                {t.navHome}
              </a>
            </li>
            <li>
              <a href="/about" onClick={go('/about')} className="hover:text-[#CFA355] transition-colors">
                {t.navAbout}
              </a>
            </li>
            <li>
              <a
                href="/products"
                onClick={go('/products')}
                className="hover:text-[#CFA355] transition-colors"
              >
                {t.ourProductsLink}
              </a>
            </li>
            <li>
              <a
                href="/contact"
                onClick={go('/contact')}
                className="hover:text-[#CFA355] transition-colors"
              >
                {t.contactUsLink}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold text-white mb-4">
            {t.globalOfficesTitle}
          </h3>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#CFA355] mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                Office B2, 17 Cercle des Bureaux, Centre Urbain Nord, El Menzah, Tunis 1082, Tunisia
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#CFA355] shrink-0" aria-hidden="true" />
              <a href="tel:+21626170771" dir="ltr" className="hover:text-white tabular-nums">
                {t.tunisiaLabel}: +216 26 170 771
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#CFA355] shrink-0" aria-hidden="true" />
              <a href="tel:+971503551980" dir="ltr" className="hover:text-white tabular-nums">
                UAE: +971 50 355 1980
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#CFA355] shrink-0" aria-hidden="true" />
              <a href="mailto:ceo@sgotrade.com" className="hover:text-white break-all">
                ceo@sgotrade.com
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-sm font-semibold text-white">{t.connectWithUsTitle}</h3>
          <div className="flex items-center gap-3">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#CFA355] hover:text-[#081B33] text-xs font-medium transition-colors"
            >
              Facebook
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#CFA355] hover:text-[#081B33] text-xs font-medium transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://www.tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#CFA355] hover:text-[#081B33] text-xs font-medium transition-colors"
            >
              TikTok
            </a>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{t.connectWithUsDesc}</p>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>{t.copyrightText}</div>
          <div className="flex items-center gap-6">
            <a href="/legal" onClick={go('/legal')} className="hover:text-white transition-colors">
              {t.legalNotice}
            </a>
            <a
              href="/privacy"
              onClick={go('/privacy')}
              className="hover:text-white transition-colors"
            >
              {t.privacyPolicy}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
