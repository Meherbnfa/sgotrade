import {
  Award,
  Bell,
  Check,
  Copy,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Search,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { SGO_LOGO_URL } from '../../components/public/PublicHeader';
import { useApp } from '../../context/AppContext';

const ADMIN_AVATAR_URL = '/src/assets/images/avatar_sgo_admin_1795916911671.jpg';

interface AdminLayoutProps {
  breadcrumb: string;
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminLayout({
  breadcrumb,
  title,
  subtitle,
  headerAction,
  children,
}: AdminLayoutProps) {
  const { currentPath, navigate, adminUsername, logoutAdmin, adminData } = useApp();
  const [quickSearch, setQuickSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyAdminLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/admin`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const newInquiriesCount =
    adminData?.inquiries.filter((inq) => inq.status === 'new').length || 0;

  const catalogNav = [
    { label: 'Products', path: '/admin/products', icon: Package },
    { label: 'Categories', path: '/admin/categories', icon: FolderTree },
    { label: 'Brands', path: '/admin/brands', icon: Award },
    { label: 'Media Library', path: '/admin/media', icon: ImageIcon },
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/admin/products?q=${encodeURIComponent(q)}` : '/admin/products');
  };

  const handleNav = (path: string) => {
    setSidebarOpen(false);
    navigate(path);
  };

  const isNavActive = (path: string) => {
    if (path === '/admin') {
      return currentPath === '/admin' || currentPath === '/admin/dashboard';
    }
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0B2240] text-slate-300 select-none border-r border-white/10">
      {/* Sidebar Mobile Close Header */}
      <div className="lg:hidden h-14 px-4 bg-[#081B33] flex items-center justify-between border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src={SGO_LOGO_URL}
            alt="SGO"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-[#CFA355]"
          />
          <span className="font-display text-sm font-bold text-white">Sterling ERP</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="p-1.5 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Back-office navigation" className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleNav('/admin')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              isNavActive('/admin')
                ? 'bg-gradient-to-r from-[#DFB96E] to-[#C69844] text-[#081B33] font-bold shadow-xs'
                : 'text-slate-300 hover:bg-white/8 hover:text-white'
            }`}
          >
            <LayoutDashboard
              className={`w-4 h-4 ${isNavActive('/admin') ? 'text-[#081B33]' : 'text-[#CFA355]'}`}
              aria-hidden="true"
            />
            <span>Dashboard</span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1 text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
            Catalog Management
          </div>
          {catalogNav.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#DFB96E] to-[#C69844] text-[#081B33] font-bold shadow-xs'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${active ? 'text-[#081B33]' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1 text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
            Commercial
          </div>
          <button
            type="button"
            onClick={() => handleNav('/admin/inquiries')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
              isNavActive('/admin/inquiries')
                ? 'bg-gradient-to-r from-[#DFB96E] to-[#C69844] text-[#081B33] font-bold shadow-xs'
                : 'text-slate-300 hover:bg-white/8 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3">
              <Mail
                className={`w-4 h-4 ${
                  isNavActive('/admin/inquiries') ? 'text-[#081B33]' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>B2B Inquiries</span>
            </span>
            {newInquiriesCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold tabular-nums ${
                  isNavActive('/admin/inquiries')
                    ? 'bg-[#081B33] text-[#CFA355]'
                    : 'bg-[#CFA355]/20 text-[#CFA355]'
                }`}
              >
                {newInquiriesCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Bottom Storefront & Logout Controls */}
      <div className="p-3 border-t border-white/10 space-y-2 bg-[#081B33]/60">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
        >
          <span>View Public Website</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#CFA355]" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => void logoutAdmin()}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FBF9F4] flex flex-col text-[#0B2240]">
      {/* Top Deep Maritime Navy ERP Header (Sterling ERP — Business Management System) */}
      <header className="h-16 bg-[#081B33] text-white border-b border-[#CFA355]/30 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Open admin menu"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg border border-white/15 text-white hover:bg-white/10 shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleNav('/admin')}
            className="flex items-center gap-3 text-left min-w-0"
          >
            <img
              src={SGO_LOGO_URL}
              alt="Sterling Group Overseas"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border-2 border-[#CFA355] shrink-0"
            />
            <div className="leading-tight min-w-0">
              <div className="font-display text-sm sm:text-base font-bold text-white truncate">
                Sterling ERP
              </div>
              <div className="text-[11px] text-[#CFA355] truncate">
                Business Management System
              </div>
            </div>
          </button>
        </div>

        <form onSubmit={handleQuickSearch} className="relative max-w-sm w-full hidden md:block">
          <label htmlFor="admin-quick-search" className="sr-only">
            Search catalog
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="admin-quick-search"
            type="search"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Search products or SKU reference..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white/10 border border-white/15 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:bg-white/15 focus:border-[#CFA355]"
          />
        </form>

        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <button
            type="button"
            aria-label="View B2B Inquiries"
            onClick={() => handleNav('/admin/inquiries')}
            className="relative p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {newInquiriesCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#CFA355] text-[#081B33] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {newInquiriesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleCopyAdminLink()}
            title="Copy dedicated Back-Office URL (/admin)"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 text-xs font-medium text-slate-200 hover:border-[#CFA355] hover:text-white transition-colors whitespace-nowrap"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#CFA355]" aria-hidden="true" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-white hover:border-[#CFA355] transition-colors whitespace-nowrap"
          >
            <span>Public Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#CFA355]" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2.5 pl-2 border-l border-white/15">
            <img
              src={ADMIN_AVATAR_URL}
              alt="Admin profile"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-[#CFA355]"
            />
            <div className="hidden md:block leading-tight">
              <div className="text-xs font-semibold text-white">
                {adminUsername || 'Admin'}
              </div>
              <div className="text-[11px] text-slate-300">Sterling Group</div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
          {SidebarContent}
        </aside>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-[#081B33]/60"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative w-64 max-w-[80vw] h-full z-10">{SidebarContent}</aside>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {/* Page Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#EAE2D3]">
            <div>
              <div className="text-[11px] font-medium text-slate-500">{breadcrumb}</div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2240] mt-0.5">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>}
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
