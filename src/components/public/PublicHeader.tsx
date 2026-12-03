import {
  Check,
  ChevronDown,
  Globe2,
  Heart,
  Home,
  Languages,
  Lock,
  Mail,
  Menu,
  Package,
  Phone,
  Search,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../../i18n';

export const SGO_LOGO_URL = '/assets/aistudio/218a5850-cc79-4c69-9080-2e0e1aa6699f_bbb59f7e.jfif';

export function PublicHeader() {
  const {
    currentPath,
    navigate,
    favoriteIds,
    language,
    setLanguage,
    t,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [langSearch, setLangSearch] = useState('');
  const langContainerRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { label: t.navHome, path: '/', icon: Home },
    { label: t.navProducts, path: '/products', icon: Package },
    { label: t.navAbout, path: '/about', icon: null },
    { label: t.navContact, path: '/contact', icon: null },
  ];

  const activeLangOption =
    SUPPORTED_LANGUAGES.find((item) => item.code === language) || SUPPORTED_LANGUAGES[0];

  const filteredLanguages = SUPPORTED_LANGUAGES.filter((item) => {
    const q = langSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.nativeName.toLowerCase().includes(q) ||
      item.englishName.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        langContainerRef.current &&
        !langContainerRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [langMenuOpen]);

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleAdminClick = (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      handleNavClick('/admin');
    }
  };

  const handleSelectLanguage = (code: (typeof SUPPORTED_LANGUAGES)[number]['code']) => {
    setLanguage(code);
    setLangMenuOpen(false);
    setLangSearch('');
  };

  return (
    <header className="sticky top-0 z-40 shadow-xs">
      {/* Slim Top Utility Strip (Maritime Navy + Gold Accents + Language Selector + Admin) */}
      <div className="bg-[#081B33] text-slate-200 border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 h-10 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Globe2 className="w-3.5 h-3.5 text-[#CFA355] shrink-0" aria-hidden="true" />
              <span>{t.topUtilityExport}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap text-slate-300">
              <Truck className="w-3.5 h-3.5 text-[#CFA355] shrink-0" aria-hidden="true" />
              <span>{t.topUtilityDelivery}</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-[#CFA355] shrink-0" aria-hidden="true" />
              <span>{t.topUtilitySolutions}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Dropdown Button */}
            <div ref={langContainerRef} className="relative">
              <button
                type="button"
                aria-label={t.languageButtonLabel}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                data-testid="language-selector-btn"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-[#CFA355] hover:text-[#081B33] text-white font-semibold transition-colors whitespace-nowrap"
              >
                <Languages className="w-3.5 h-3.5 text-[#CFA355] shrink-0" aria-hidden="true" />
                <span>{activeLangOption.nativeName}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${langMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={t.languageButtonLabel}
                  className="absolute ltr:right-0 rtl:left-0 mt-1.5 w-64 rounded-xl bg-white border border-[#EAE2D3] shadow-xl text-[#0B2240] z-50 overflow-hidden"
                >
                  <div className="p-2 border-b border-[#EAE2D3] bg-[#FBF9F4]">
                    <div className="relative">
                      <Search
                        className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={langSearch}
                        onChange={(e) => setLangSearch(e.target.value)}
                        placeholder={t.languageSearchPlaceholder}
                        className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-[#EAE2D3] rounded-lg text-[#0B2240] focus:outline-none focus:border-[#CFA355]"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto py-1">
                    {filteredLanguages.length === 0 ? (
                      <div className="px-3 py-3 text-xs text-slate-500 text-center">
                        {t.languageNoMatch}
                      </div>
                    ) : (
                      filteredLanguages.map((item) => {
                        const isSelected = item.code === language;
                        return (
                          <button
                            key={item.code}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelectLanguage(item.code)}
                            className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                              isSelected
                                ? 'bg-[#F6F1E7] text-[#081B33] font-bold'
                                : 'text-[#0B2240] hover:bg-[#FBF9F4]'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span className="uppercase text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#EAE2D3]/70 text-[#081B33]">
                                {item.code}
                              </span>
                              <span className="truncate">{item.nativeName}</span>
                              {item.nativeName !== item.englishName && (
                                <span className="text-[10px] text-slate-400 truncate">
                                  ({item.englishName})
                                </span>
                              )}
                            </span>
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-[#A67C35] shrink-0" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <a
              href="/admin"
              onClick={handleAdminClick}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-[#CFA355] hover:text-[#081B33] text-white font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Lock className="w-3 h-3 text-[#CFA355]" aria-hidden="true" />
              <span>{t.adminLabel}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Brand Header + Navigation Bar */}
      <div className="bg-[#FBF9F4]/98 backdrop-blur-md border-b border-[#EAE2D3]">
        {/* Row 1: Crest + Brand Wordmark + Contact Coordinates */}
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
            className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFA355] rounded-lg"
          >
            <img
              src={SGO_LOGO_URL}
              alt="Sterling Group Overseas Emblem"
              referrerPolicy="no-referrer"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-[#CFA355] shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <div className="font-display font-bold text-base sm:text-xl tracking-tight text-[#0B2240] truncate">
                Sterling Group Overseas
              </div>
              <div className="font-display italic text-[11px] sm:text-xs text-[#A67C35] truncate">
                {t.tagline}
              </div>
            </div>
          </a>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <div className="hidden lg:flex flex-col items-end text-xs text-slate-600 space-y-0.5">
              <a
                href="tel:+21626170771"
                className="inline-flex items-center gap-1.5 font-medium text-[#0B2240] hover:text-[#A67C35] tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#CFA355]" aria-hidden="true" />
                <span dir="ltr">+216 26 170 771</span>
              </a>
              <a
                href="mailto:ceo@sgotrade.com"
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0B2240]"
              >
                <Mail className="w-3.5 h-3.5 text-[#CFA355]" aria-hidden="true" />
                <span>ceo@sgotrade.com</span>
              </a>
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#EAE2D3] bg-white text-[#0B2240] hover:bg-[#F6F1E7] transition-colors shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Row 2: Clean Desktop Navigation + Saved Shortlist */}
        <div className="hidden lg:block border-t border-[#EAE2D3] bg-[#F6F1E7]/65">
          <div className="max-w-[1380px] mx-auto px-6 h-11 flex items-center justify-between gap-6">
            <nav aria-label="Main navigation" className="flex items-center gap-2">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/'
                    ? currentPath === '/'
                    : currentPath === item.path || currentPath.startsWith(`${item.path}/`);
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.path);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#C89B4B] text-white shadow-xs'
                        : 'text-[#0B2240] hover:bg-[#EAE2D3]/60'
                    }`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-5 text-xs font-semibold text-[#0B2240]">
              <button
                type="button"
                onClick={() => handleNavClick('/products')}
                className="inline-flex items-center gap-1.5 hover:text-[#A67C35] transition-colors whitespace-nowrap"
              >
                <Heart
                  className={`w-4 h-4 ${favoriteIds.length > 0 ? 'fill-[#CFA355] text-[#CFA355]' : 'text-slate-600'}`}
                  aria-hidden="true"
                />
                <span>{t.savedLabel}</span>
                <span className="px-1.5 py-0.5 rounded bg-[#EAE2D3] text-[#0B2240] text-[10px] font-bold tabular-nums">
                  {favoriteIds.length}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-[#EAE2D3] bg-[#FBF9F4] px-4 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.path);
                  }}
                  className={`px-3 py-2.5 rounded-lg text-sm font-semibold min-h-[44px] flex items-center ${
                    isActive
                      ? 'bg-[#C89B4B] text-white'
                      : 'text-[#0B2240] hover:bg-[#EAE2D3]/60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="/admin"
              onClick={handleAdminClick}
              className="mt-1 px-3 py-2.5 rounded-lg bg-[#081B33] text-white text-sm font-semibold min-h-[44px] flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4 text-[#CFA355]" aria-hidden="true" />
              <span>{t.adminBackOfficeLabel}</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
