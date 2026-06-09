import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { formatDateTime } from '../../utils/formatDate';
import { Badge } from '../../components/ui/Badge';

const actionColor = (a) => {
  if (a.includes('create')) return 'green';
  if (a.includes('delete')) return 'red';
  if (a.includes('approve')) return 'indigo';
  if (a.includes('reject')) return 'red';
  if (a.includes('return')) return 'blue';
  return 'slate';
};

/** Formats a metadata key into a human-readable label */
const prettyKey = (key) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();

/** Formats a metadata value cleanly */
const prettyValue = (val) => {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'number') {
    // If it looks like a penalty/cost, add ₹
    return String(val);
  }
  return String(val);
};

function MetaDetails({ metadata }) {
  if (!metadata || Object.keys(metadata).length === 0) return <span className="text-slate-400">—</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {Object.entries(metadata).map(([k, v]) => (
        <span
          key={k}
          className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs"
        >
          <span className="text-slate-400 font-medium">{prettyKey(k)}:</span>
          <span className="text-slate-700 dark:text-slate-200 font-semibold">
            {k.toLowerCase().includes('penalty') || k.toLowerCase().includes('cost')
              ? `₹${prettyValue(v)}`
              : prettyValue(v)}
          </span>
        </span>
      ))}
    </div>
  );
}

export default function AuditLogs() {
  const { data, isLoading } = useQuery({
    queryKey: ['audit'],
    queryFn: async () => (await api.get('/audit')).data,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Important actions across the system.</p>
      </div>

      {isLoading ? (
        <div className="text-slate-500">Loading…</div>
      ) : data.logs.length === 0 ? (
        <div className="card p-10 text-center text-slate-500">No audit entries yet.</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs uppercase text-slate-500 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3 whitespace-nowrap">When</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Entity</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.logs.map((l) => (
                  <tr key={l._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-5 py-3 text-slate-500 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium">{l.actor?.name || '—'}</p>
                      <p className="text-xs text-slate-400">{l.actor?.email || ''}</p>
                    </td>
                    <td className="px-5 py-3">
                      <Badge color={actionColor(l.action)}>{l.action.replace(/\./g, ' › ')}</Badge>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{l.entityType}</td>
                    <td className="px-5 py-3 max-w-[360px]">
                      <MetaDetails metadata={l.metadata} />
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
