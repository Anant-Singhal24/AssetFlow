import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatDate';
import { Badge } from '../../components/ui/Badge';

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Your account details.</p>
      </div>
      <div className="card p-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-brand-500 to-indigo-700 text-white text-2xl font-bold flex items-center justify-center">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-semibold">{user?.name}</p>
            <p className="text-slate-500 text-sm">{user?.email}</p>
            <Badge color={user?.role === 'admin' ? 'indigo' : 'slate'}>{user?.role}</Badge>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Joined</p>
            <p className="font-medium">{formatDateTime(user?.createdAt)}</p>
          </div>
          <div>
            <p className="text-slate-500">Account ID</p>
            <p className="font-mono text-xs break-all">{user?.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
