import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Badge, statusColor } from '../../components/ui/Badge';
import { formatDate } from '../../utils/formatDate';
import { ClipboardList, AlertTriangle, RotateCcw } from 'lucide-react';

export default function MyBookings() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: async () => (await api.get('/bookings')).data,
    refetchInterval: 15000,
  });

  const cancelMut = useMutation({
    mutationFn: (id) => api.patch(`/bookings/${id}/cancel`),
    onSuccess: () => { toast.success('Booking cancelled'); qc.invalidateQueries({ queryKey: ['my-bookings'] }); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  const returnMut = useMutation({
    mutationFn: (id) => api.patch(`/bookings/${id}/self-return`),
    onSuccess: (res) => {
      const b = res.data.booking;
      if (b.overduePenalty > 0) {
        toast.error(`Returned! You owe ₹${b.overduePenalty} penalty (${b.overdueDays} overdue day${b.overdueDays > 1 ? 's' : ''}).`, { duration: 6000 });
      } else {
        toast.success('Asset returned successfully!');
      }
      qc.invalidateQueries({ queryKey: ['my-bookings'] });
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  const overdueBookings = data?.bookings?.filter((b) => b.status === 'overdue') || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Bookings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Track the status of every asset you've requested.</p>
      </div>

      {/* Overdue alert banner */}
      {overdueBookings.length > 0 && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20 p-4 flex gap-3">
          <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-semibold text-rose-700 dark:text-rose-400">
              {overdueBookings.length} overdue booking{overdueBookings.length > 1 ? 's' : ''}!
            </p>
            <p className="text-sm text-rose-600 dark:text-rose-300 mt-0.5">
              A penalty of <span className="font-bold">₹100 per day</span> is charged for late returns.
              Please return the asset(s) immediately to avoid additional charges.
            </p>
          </div>
        </div>
      )}

      {isLoading ? <div className="text-slate-500">Loading…</div> : data.bookings.length === 0 ? (
        <div className="card p-10 text-center text-slate-500"><ClipboardList className="mx-auto mb-2" /> You haven't booked any assets yet.</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Asset</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Period</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Penalty</th>
                  <th className="px-5 py-3">Notes</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.bookings.map((b) => {
                  const isOverdue = b.status === 'overdue';
                  const daysOverdue = isOverdue
                    ? Math.max(1, Math.ceil((Date.now() - new Date(b.endDate)) / (1000 * 60 * 60 * 24)))
                    : 0;
                  const estimatedPenalty = isOverdue ? daysOverdue * 100 : 0;

                  return (
                    <tr key={b._id} className={isOverdue ? 'bg-rose-50/50 dark:bg-rose-900/10' : ''}>
                      <td className="px-5 py-3">
                        <p className="font-medium">{b.asset?.name}</p>
                        <p className="text-xs text-slate-500">{b.asset?.category}</p>
                      </td>
                      <td className="px-5 py-3">{b.quantity}</td>
                      <td className="px-5 py-3 text-slate-500 whitespace-nowrap">
                        {formatDate(b.startDate)} → {formatDate(b.endDate)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge color={statusColor(b.status)}>{b.status}</Badge>
                        {b.status === 'rejected' && b.rejectionReason && (
                          <p className="text-xs text-rose-500 mt-1">{b.rejectionReason}</p>
                        )}
                        {isOverdue && (
                          <p className="text-xs text-rose-500 mt-1 font-medium">
                            {daysOverdue} day{daysOverdue > 1 ? 's' : ''} overdue
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        {b.status === 'returned' && b.overduePenalty > 0 ? (
                          <span className="text-rose-600 font-semibold">₹{b.overduePenalty}</span>
                        ) : isOverdue ? (
                          <span className="text-rose-500 font-semibold animate-pulse">~₹{estimatedPenalty}</span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-slate-500 max-w-[180px] truncate">{b.notes || '—'}</td>
                      <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                        {b.status === 'pending' && (
                          <button
                            onClick={() => cancelMut.mutate(b._id)}
                            disabled={cancelMut.isPending}
                            className="btn-secondary py-1 px-3 text-xs"
                          >
                            Cancel
                          </button>
                        )}
                        {(b.status === 'approved' || b.status === 'overdue') && (
                          <button
                            onClick={() => returnMut.mutate(b._id)}
                            disabled={returnMut.isPending}
                            className={`py-1 px-3 text-xs flex items-center gap-1 rounded-lg font-medium transition ${
                              isOverdue
                                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            }`}
                          >
                            <RotateCcw size={12} />
                            {isOverdue ? 'Return Now' : 'Return'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
