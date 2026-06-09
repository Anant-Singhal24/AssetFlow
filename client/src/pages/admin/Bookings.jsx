import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Badge, statusColor } from '../../components/ui/Badge';
import { formatDate } from '../../utils/formatDate';
import Modal from '../../components/ui/Modal';

const TABS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'returned', label: 'Returned' },
  { key: 'rejected', label: 'Rejected' },
];

export default function AdminBookings() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('pending');
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings', tab],
    queryFn: async () => (await api.get('/bookings/all', { params: tab ? { status: tab } : {} })).data,
  });

  const action = useMutation({
    mutationFn: ({ id, kind, body }) => api.patch(`/bookings/${id}/${kind}`, body || {}),
    onSuccess: (_, vars) => {
      toast.success(`Booking ${vars.kind}d`);
      qc.invalidateQueries({ queryKey: ['admin-bookings'] });
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setRejecting(null); setReason('');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Bookings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Approve, reject, or mark assets as returned.</p>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap ${tab === t.key ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? <div className="text-slate-500">Loading…</div> : data.bookings.length === 0 ? (
        <div className="card p-10 text-center text-slate-500">No bookings in this view.</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Asset</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Period</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="px-5 py-3">
                      <p className="font-medium">{b.user?.name}</p>
                      <p className="text-xs text-slate-500">{b.user?.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium">{b.asset?.name}</p>
                      <p className="text-xs text-slate-500">{b.asset?.category}</p>
                    </td>
                    <td className="px-5 py-3">{b.quantity}</td>
                    <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{formatDate(b.startDate)} → {formatDate(b.endDate)}</td>
                    <td className="px-5 py-3"><Badge color={statusColor(b.status)}>{b.status}</Badge></td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      {b.status === 'pending' && (
                        <>
                          <button onClick={() => action.mutate({ id: b._id, kind: 'approve' })} className="btn-primary py-1 px-3 text-xs">Approve</button>
                          <button onClick={() => setRejecting(b)} className="btn-danger py-1 px-3 text-xs ml-2">Reject</button>
                        </>
                      )}
                      {(b.status === 'approved' || b.status === 'overdue') && (
                        <button onClick={() => action.mutate({ id: b._id, kind: 'return' })} className="btn-secondary py-1 px-3 text-xs">Mark returned</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Reject booking"
        footer={
          <>
            <button onClick={() => setRejecting(null)} className="btn-secondary">Cancel</button>
            <button onClick={() => action.mutate({ id: rejecting._id, kind: 'reject', body: { reason } })} className="btn-danger">Reject</button>
          </>
        }
      >
        <p className="text-sm text-slate-500 mb-3">Provide a reason. The user will be notified.</p>
        <textarea rows={3} className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Asset reserved for an upcoming event." />
      </Modal>
    </div>
  );
}
