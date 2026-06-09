import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';

export default function AdminAssets() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-assets'],
    queryFn: async () => (await api.get('/assets')).data,
  });

  const del = useMutation({
    mutationFn: (id) => api.delete(`/assets/${id}`),
    onSuccess: () => { toast.success('Asset deleted'); qc.invalidateQueries({ queryKey: ['admin-assets'] }); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Assets</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Create, update, and remove inventory items.</p>
        </div>
        <Link to="/admin/assets/new" className="btn-primary"><Plus size={16} /> New asset</Link>
      </div>

      {isLoading ? <div className="text-slate-500">Loading…</div> : data.assets.length === 0 ? (
        <div className="card p-10 text-center text-slate-500"><Package className="mx-auto mb-2" /> No assets yet.</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Asset</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">SKU</th>
                  <th className="px-5 py-3">Available / Total</th>
                  <th className="px-5 py-3">Condition</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.assets.map((a) => (
                  <tr key={a._id}>
                    <td className="px-5 py-3">
                      <p className="font-medium">{a.name}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{a.description}</p>
                    </td>
                    <td className="px-5 py-3">{a.category}</td>
                    <td className="px-5 py-3 font-mono text-xs">{a.sku || '—'}</td>
                    <td className="px-5 py-3"><span className="font-semibold">{a.availableQuantity}</span> <span className="text-slate-400">/ {a.totalQuantity}</span></td>
                    <td className="px-5 py-3"><Badge color={a.condition === 'good' ? 'green' : a.condition === 'fair' ? 'amber' : 'red'}>{a.condition}</Badge></td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <Link to={`/admin/assets/${a._id}/edit`} className="btn-ghost p-2"><Pencil size={14} /></Link>
                      <button onClick={() => confirm(`Delete "${a.name}"?`) && del.mutate(a._id)} className="btn-ghost p-2 text-rose-600"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
