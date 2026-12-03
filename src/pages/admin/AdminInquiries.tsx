import { Mail } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useApp } from '../../context/AppContext';
import type { B2BInquiry } from '../../types/catalog';

export function AdminInquiries() {
  const { adminData, adminToken, refreshAdminData } = useApp();
  const inquiries = adminData?.inquiries || [];

  const handleStatusChange = async (id: string, status: B2BInquiry['status']) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await refreshAdminData();
    }
  };

  return (
    <AdminLayout
      breadcrumb="Commercial / B2B Inquiries"
      title="B2B Quote & Contact Inquiries"
      subtitle="Review inbound wholesale quotation requests from global buyers"
    >
      <div className="bg-white border border-[#EAE2D3] rounded-xl overflow-hidden">
        <div className="px-5 py-4 bg-[#F6F1E7] border-b border-[#EAE2D3] flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B2240]">
            <Mail className="w-4 h-4 text-[#A67C35]" aria-hidden="true" />
            <span>Inbound B2B Leads ({inquiries.length})</span>
          </div>
        </div>

        <div className="divide-y divide-[#F2ECE0]">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 hover:bg-[#FBF9F4] transition-colors"
            >
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <strong className="text-sm text-[#0B2240]">{inq.companyName}</strong>
                  <span aria-hidden="true">·</span>
                  <span>{inq.contactName}</span>
                  {inq.country && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{inq.country}</span>
                    </>
                  )}
                </div>
                <div className="text-xs text-slate-600">
                  <a href={`mailto:${inq.email}`} className="font-semibold text-[#0B2240] hover:underline">
                    {inq.email}
                  </a>
                  {inq.phone && <span className="ml-3 tabular-nums">{inq.phone}</span>}
                </div>
                {inq.productName && (
                  <div className="text-xs font-semibold text-[#A67C35]">
                    Product Reference: {inq.productName}
                  </div>
                )}
                <p className="text-sm text-slate-700 pt-1 whitespace-pre-line">{inq.message}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <select
                  aria-label={`Status for inquiry from ${inq.companyName}`}
                  value={inq.status}
                  onChange={(e) =>
                    void handleStatusChange(inq.id, e.target.value as B2BInquiry['status'])
                  }
                  className="px-3 py-1.5 text-xs font-semibold border border-[#EAE2D3] rounded-lg bg-[#FBF9F4] text-[#0B2240] focus:outline-none focus:border-[#0B2240]"
                >
                  <option value="new">New Lead</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="quoted">Quote Sent</option>
                </select>
              </div>
            </div>
          ))}

          {inquiries.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-500">
              No B2B inquiries received yet.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
