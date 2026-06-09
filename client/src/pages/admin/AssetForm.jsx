import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { ChevronLeft } from 'lucide-react';

const empty = { name: '', category: '', sku: '', description: '', totalQuantity: 1, condition: 'good' };

export default function AssetForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);

  const { data } = useQuery({
    queryKey: ['asset', id],
    queryFn: async () => (await api.get(`/assets/${id}`)).data,
    enabled: editing,
  });
  useEffect(() => {
    if (data?.asset) {
      const a = data.asset;
      setForm({ name: a.name, category: a.category, sku: a.sku || '', description: a.description || '', totalQuantity: a.totalQuantity, condition: a.condition });
    }
  }, [data]);

  const save = useMutation({
    mutationFn: (payload) => editing ? api.patch(`/assets/${id}`, payload) : api.post('/assets', payload),
    onSuccess: () => { toast.success(editing ? 'Asset updated' : 'Asset created'); qc.invalidateQueries({ queryKey: ['admin-assets'] }); navigate('/admin/assets'); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  const submit = (e) => { e.preventDefault(); save.mutate({ ...form, totalQuantity: Number(form.totalQuantity) }); };

  return (
    <div className="max-w-2xl space-y-5">
      <Link to="/admin/assets" className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 inline-flex items-center gap-1"><ChevronLeft size={14} /> Back to assets</Link>
      <h1 className="text-2xl font-bold tracking-tight">{editing ? 'Edit asset' : 'New asset'}</h1>
      <form onSubmit={submit} className="card p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label">Name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="label">Category</label><input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required placeholder="Laptops, Cameras…" /></div>
          <div><label className="label">SKU</label><input className="input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
          <div><label className="label">Total quantity</label><input type="number" min={0} className="input" value={form.totalQuantity} onChange={(e) => setForm({ ...form, totalQuantity: e.target.value })} required /></div>
          <div className="sm:col-span-2"><label className="label">Description</label><textarea rows={3} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div>
            <label className="label">Condition</label>
            <select className="input" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
              <option value="good">Good</option><option value="fair">Fair</option><option value="damaged">Damaged</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Link to="/admin/assets" className="btn-secondary">Cancel</Link>
          <button disabled={save.isPending} className="btn-primary">{save.isPending ? 'Saving…' : (editing ? 'Update' : 'Create')}</button>
        </div>
      </form>
    </div>
  );
}
