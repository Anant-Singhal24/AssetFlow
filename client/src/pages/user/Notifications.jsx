import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Bell, CheckCheck } from 'lucide-react';
import { formatDateTime } from '../../utils/formatDate';

export default function Notifications() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications')).data,
  });
  const markRead = useMutation({
    mutationFn: (id) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
  const markAll = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notifications'] }); qc.invalidateQueries({ queryKey: ['notif-count'] }); },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Approvals, rejections, deadlines, and overdue alerts.</p>
        </div>
        {data?.notifications?.length > 0 && (
          <button onClick={() => markAll.mutate()} className="btn-secondary text-xs"><CheckCheck size={14} /> Mark all read</button>
        )}
      </div>

      {isLoading ? <div className="text-slate-500">Loading…</div> :
        data.notifications.length === 0 ? (
          <div className="card p-10 text-center text-slate-500"><Bell className="mx-auto mb-2" /> No notifications.</div>
        ) : (
          <div className="card divide-y divide-slate-100 dark:divide-slate-800">
            {data.notifications.map((n) => (
              <div key={n._id} className={`p-4 flex items-start gap-3 ${!n.read ? 'bg-brand-50/40 dark:bg-brand-600/5' : ''}`}>
                <div className={`h-2 w-2 rounded-full mt-2 ${!n.read ? 'bg-brand-500' : 'bg-slate-300'}`} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{n.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1">{formatDateTime(n.createdAt)}</p>
                </div>
                {!n.read && <button onClick={() => markRead.mutate(n._id)} className="text-xs text-brand-600 hover:underline">Mark read</button>}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
