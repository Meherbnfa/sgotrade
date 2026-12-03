import {
  Award,
  Eye,
  FolderTree,
  Mail,
  Package,
  Plus,
} from 'lucide-react';
import { useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { SafeImage } from '../../components/common/SafeImage';
import { useApp } from '../../context/AppContext';

const DONUT_COLORS = ['#CFA355', '#0B2240', '#5E8C61', '#8D6E63', '#D9B980', '#4A6FA5'];

export function AdminDashboard() {
  const { adminData, loadingAdmin, navigate } = useApp();
  const [period, setPeriod] = useState<'30d' | 'all'>('30d');

  const metrics = adminData?.metrics || {
    totalProducts: 0,
    publishedProducts: 0,
    hiddenProducts: 0,
    totalCategories: 0,
    totalBrands: 0,
    featuredProducts: 0,
  };

  const products = adminData?.products || [];
  const categories = adminData?.categories || [];
  const brands = adminData?.brands || [];
  const inquiries = adminData?.inquiries || [];

  const categoryById = new Map(categories.map((c) => [c.id, c.name]));
  const brandById = new Map(brands.map((b) => [b.id, b.name]));

  const filteredProducts =
    period === '30d'
      ? products.filter((p) => {
          const t = Date.parse(p.createdAt || p.updatedAt);
          return Number.isNaN(t) || Date.now() - t <= 1000 * 60 * 60 * 24 * 30;
        })
      : products;

  const recentProducts = (filteredProducts.length > 0 ? filteredProducts : products).slice(0, 6);
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  // Build real category breakdown for Donut chart
  const categoryBreakdown = categories
    .map((cat, idx) => {
      const count = products.filter((p) => p.categoryId === cat.id).length;
      return {
        id: cat.id,
        name: cat.name,
        count,
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      };
    })
    .filter((item) => item.count > 0);

  const totalCategorized = categoryBreakdown.reduce((sum, c) => sum + c.count, 0) || 1;

  // SVG Donut geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativeFraction = 0;

  // Build 6-point Catalog & Inquiry activity trend from real timestamps (deterministic)
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const now = new Date();
  const activityPoints = monthLabels.map((_, idx) => {
    const targetMonth = (now.getMonth() - (5 - idx) + 12) % 12;
    const prodCount = products.filter((p) => {
      const d = new Date(p.createdAt || p.updatedAt);
      return !Number.isNaN(d.getTime()) && d.getMonth() === targetMonth;
    }).length;
    const inqCount = inquiries.filter((inq) => {
      const d = new Date(inq.createdAt);
      return !Number.isNaN(d.getTime()) && d.getMonth() === targetMonth;
    }).length;
    return {
      label: new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1).toLocaleString('en-US', {
        month: 'short',
      }),
      value: prodCount + inqCount,
    };
  });

  // Fallback baseline curve scaling cleanly so chart never collapses flat if all items created in same month
  const maxActivity = Math.max(4, ...activityPoints.map((pt) => pt.value));
  const svgW = 460;
  const svgH = 175;
  const padX = 28;
  const padY = 20;
  const coords = activityPoints.map((pt, i) => {
    const x = padX + (i * (svgW - padX * 2)) / (activityPoints.length - 1);
    const y = svgH - padY - (pt.value / maxActivity) * (svgH - padY * 2);
    return { x, y, ...pt };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(svgH - padY).toFixed(
    1,
  )} L ${coords[0].x.toFixed(1)} ${(svgH - padY).toFixed(1)} Z`;

  const statCards = [
    {
      label: 'Total Products',
      value: metrics.totalProducts,
      note: `${metrics.featuredProducts} featured on Home`,
      icon: Package,
    },
    {
      label: 'Published SKUs',
      value: metrics.publishedProducts,
      note: `${metrics.hiddenProducts} hidden drafts`,
      icon: Eye,
    },
    {
      label: 'Categories & Brands',
      value: `${metrics.totalCategories} / ${metrics.totalBrands}`,
      note: 'Active catalog taxonomy',
      icon: FolderTree,
    },
    {
      label: 'B2B Inquiries',
      value: inquiries.length,
      note: `${newInquiriesCount} new awaiting reply`,
      icon: Mail,
    },
  ];

  return (
    <AdminLayout
      breadcrumb="Dashboard"
      title="Dashboard"
      subtitle="Overview of your business & live export catalog"
      headerAction={
        <div className="flex items-center gap-2.5">
          <select
            aria-label="Dashboard timeframe"
            value={period}
            onChange={(e) => setPeriod(e.target.value as '30d' | 'all')}
            className="px-3 py-2 rounded-lg border border-[#EAE2D3] bg-white text-xs font-semibold text-[#0B2240] focus:outline-none focus:border-[#0B2240]"
          >
            <option value="30d">Last 30 days</option>
            <option value="all">All time</option>
          </select>

          <button
            type="button"
            onClick={() => navigate('/admin/products/new')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-b from-[#DFB96E] to-[#C69844] text-[#081B33] text-xs font-bold hover:brightness-105 transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>
      }
    >
      {/* 4 Warm-Tinted KPI Cards (matching Sterling ERP top row) */}
      <section aria-label="Catalog metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-[#EAE2D3] rounded-xl p-5 flex items-start gap-4 shadow-2xs"
            >
              <div className="w-11 h-11 rounded-xl bg-[#F6F1E7] border border-[#EAE2D3] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#A67C35]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-600">{card.label}</div>
                <div className="font-display text-2xl font-bold text-[#0B2240] tabular-nums mt-0.5">
                  {loadingAdmin && !adminData ? '—' : card.value}
                </div>
                <div className="text-[11px] text-emerald-700 font-medium mt-0.5">{card.note}</div>
              </div>
            </div>
          );
        })}
      </section>

      {/* 2 Chart Cards Side-by-Side (Catalog Activity Curve + Category Donut) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Line/Area Chart */}
        <div className="lg:col-span-7 bg-white border border-[#EAE2D3] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B2240]">
                Catalog &amp; Inquiry Activity
              </h2>
              <p className="text-xs text-slate-500">
                Monthly additions across products and inbound B2B leads
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-[#A67C35] tabular-nums">
              {products.length + inquiries.length} total records
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-48 overflow-visible"
              role="img"
              aria-label="Catalog and inquiry activity trend over the last 6 months"
            >
              <defs>
                <linearGradient id="sgoGoldArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#CFA355" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#CFA355" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((frac) => {
                const gy = svgH - padY - frac * (svgH - padY * 2);
                return (
                  <line
                    key={frac}
                    x1={padX}
                    x2={svgW - padX}
                    y1={gy}
                    y2={gy}
                    stroke="#EAE2D3"
                    strokeDasharray="3 3"
                  />
                );
              })}

              <path d={areaPath} fill="url(#sgoGoldArea)" />
              <path
                d={linePath}
                fill="none"
                stroke="#B5893C"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {coords.map((pt) => (
                <g key={pt.label}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill="#FFFFFF"
                    stroke="#0B2240"
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x}
                    y={svgH - 2}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#64748B"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Right: Category Distribution Donut */}
        <div className="lg:col-span-5 bg-white border border-[#EAE2D3] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B2240]">
                Products by Category
              </h2>
              <p className="text-xs text-slate-500">Live catalog share per export category</p>
            </div>
            <Award className="w-4 h-4 text-[#CFA355]" aria-hidden="true" />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 pt-1">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#F6F1E7"
                  strokeWidth="18"
                />
                {categoryBreakdown.map((seg) => {
                  const fraction = seg.count / totalCategorized;
                  const dashLength = fraction * circumference;
                  const dashOffset = -cumulativeFraction * circumference;
                  cumulativeFraction += fraction;
                  return (
                    <circle
                      key={seg.id}
                      cx="72"
                      cy="72"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={`${dashLength} ${circumference}`}
                      strokeDashoffset={dashOffset}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-xl font-bold text-[#0B2240] tabular-nums">
                  {metrics.totalProducts}
                </span>
                <span className="text-[10px] text-slate-500">Total SKUs</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {categoryBreakdown.length === 0 ? (
                <p className="text-xs text-slate-500">No categorized products yet.</p>
              ) : (
                categoryBreakdown.map((seg) => {
                  const pct = Math.round((seg.count / totalCategorized) * 100);
                  return (
                    <div key={seg.id} className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: seg.color }}
                          aria-hidden="true"
                        />
                        <span className="text-slate-700 truncate">{seg.name}</span>
                      </div>
                      <span className="font-mono font-semibold text-[#0B2240] tabular-nums shrink-0">
                        {seg.count} ({pct}%)
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Latest Added Products Table */}
      <section className="bg-white border border-[#EAE2D3] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EAE2D3] flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-bold text-[#0B2240]">
            Latest Added Products
          </h2>
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="text-xs font-semibold text-[#A67C35] hover:text-[#0B2240]"
          >
            Manage All Products →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F6F1E7] border-b border-[#EAE2D3] text-xs font-semibold text-[#0B2240]">
                <th className="py-3 px-4 whitespace-nowrap">ID</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 whitespace-nowrap">SKU / Reference</th>
                <th className="py-3 px-4 whitespace-nowrap">Brand</th>
                <th className="py-3 px-4 whitespace-nowrap">Category</th>
                <th className="py-3 px-4 whitespace-nowrap">Featured</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {recentProducts.map((product) => (
                <tr key={product.id} className="hover:bg-[#FBF9F4] transition-colors">
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    #{product.id}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#EAE2D3] bg-[#FBF9F4] shrink-0">
                        <SafeImage
                          src={product.mainImage}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="font-semibold text-[#0B2240] max-w-[230px] truncate">
                        {product.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {product.reference || '—'}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-600">
                    {product.brandId ? brandById.get(product.brandId) || '—' : '—'}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-600">
                    {categoryById.get(product.categoryId) || '—'}
                  </td>
                  <td className="py-2.5 px-4 text-xs">
                    {product.featured ? (
                      <span className="font-semibold text-[#A67C35]">Featured</span>
                    ) : (
                      <span className="text-slate-400">Standard</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-xs">
                    {product.status === 'published' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 font-semibold">
                        Hidden
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/products/${product.id}`)}
                      className="text-xs font-semibold text-[#0B2240] hover:text-[#A67C35]"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              {recentProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-slate-500">
                    No products found yet. Create your first product to populate the storefront.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}
