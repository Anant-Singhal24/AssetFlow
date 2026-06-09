import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Search, Package, Filter } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';

export default function BrowseAssets() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ quantity: 1, startDate: '', endDate: '', duration: 1, notes: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['assets', search, category],
    queryFn: async () => (await api.get('/assets', { params: { search, category } })).data,
  });
  const { data: cats } = useQuery({ queryKey: ['cats'], queryFn: async () => (await api.get('/assets/categories')).data });

  const bookMut = useMutation({
    mutationFn: (payload) => api.post('/bookings', payload),
    onSuccess: () => { toast.success('Booking submitted for approval'); setSelected(null); qc.invalidateQueries({ queryKey: ['assets'] }); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const DURATIONS = [
    { label: '1 day', days: 1 },
    { label: '2 days', days: 2 },
    { label: '3 days', days: 3 },
    { label: '5 days', days: 5 },
    { label: '1 week', days: 7 },
    { label: '2 weeks', days: 14 },
    { label: '3 weeks', days: 21 },
    { label: '1 month', days: 30 },
  ];

  const addDays = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  const open = (asset) => {
    setSelected(asset);
    setForm({ quantity: 1, startDate: today, endDate: addDays(1), duration: 1, notes: '' });
  };

  const handleDuration = (days) => {
    setForm((f) => ({ ...f, duration: days, endDate: addDays(days) }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (form.quantity > selected.availableQuantity) return toast.error(`Only ${selected.availableQuantity} available`);
    bookMut.mutate({ assetId: selected._id, ...form, quantity: Number(form.quantity) });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Browse Assets</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Request to book any available asset for a specific period.</p>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, SKU…" className="input pl-9" />
        </div>
        <div className="relative sm:w-56">
          <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input pl-9 appearance-none">
            <option value="">All categories</option>
            {cats?.categories?.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-slate-500">Loading assets…</div>
      ) : data.assets.length === 0 ? (
        <div className="card p-10 text-center text-slate-500"><Package className="mx-auto mb-2" /> No assets match your filters.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data.assets.map((a) => (
            <div key={a._id} className="card p-5 flex flex-col">
              <div className="h-32 -mx-5 -mt-5 mb-4 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center rounded-t-xl">
                <Package size={48} className="text-brand-500/70" />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold leading-tight">{a.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{a.category}{a.sku ? ` · ${a.sku}` : ''}</p>
                </div>
                <Badge color={a.condition === 'good' ? 'green' : a.condition === 'fair' ? 'amber' : 'red'}>{a.condition}</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2 flex-1">{a.description || 'No description.'}</p>
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm">
                  <span className={`font-semibold ${a.availableQuantity === 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>{a.availableQuantity}</span>
                  <span className="text-slate-400"> / {a.totalQuantity} available</span>
                </p>
                <button onClick={() => open(a)} disabled={a.availableQuantity === 0} className="btn-primary py-1.5 px-3 text-xs">
                  {a.availableQuantity === 0 ? 'Out of stock' : 'Request'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Request — ${selected?.name || ''}`}
        footer={
          <>
            <button onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
            <button onClick={submit} disabled={bookMut.isPending} className="btn-primary">{bookMut.isPending ? 'Submitting…' : 'Submit request'}</button>
          </>
        }
      >
        {selected && (
          <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Quantity</label>
                <input type="number" min={1} max={selected.availableQuantity} value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="input" required />
                <p className="text-xs text-slate-500 mt-1">Available: {selected.availableQuantity}</p>
              </div>
              <div>
                <label className="label">Condition</label>
                <input value={selected.condition} disabled className="input capitalize" />
              </div>
              <div>
                <label className="label">Start date</label>
                <input type="date" value={form.startDate} disabled className="input opacity-60 cursor-not-allowed" />
                <p className="text-xs text-slate-500 mt-1">Fixed to today</p>
              </div>
              <div className="col-span-2">
                <label className="label">Return date (duration)</label>
                <div className="grid grid-cols-4 gap-2 mt-1">
                  {DURATIONS.map(({ label, days }) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => handleDuration(days)}
                      className={`py-2 px-1 rounded-lg text-xs font-medium border transition ${
                        form.duration === days
                          ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-brand-400 hover:text-brand-600'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Returns by: <span className="font-semibold text-slate-700 dark:text-slate-300">{new Date(form.endDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </p>
              </div>
            </div>
            <div>
              <label className="label">Notes (optional)</label>
              <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
