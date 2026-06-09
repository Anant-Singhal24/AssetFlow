import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Package, ClipboardList, Bell, User, Settings, Users, ShieldCheck, FileClock, Boxes, X,
} from 'lucide-react';

const userNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assets', label: 'Browse Assets', icon: Package, userOnly: true },
  { to: '/bookings', label: 'My Bookings', icon: ClipboardList, userOnly: true },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
];

const adminNav = [
  { to: '/admin/assets', label: 'Manage Assets', icon: Boxes },
  { to: '/admin/bookings', label: 'All Bookings', icon: ShieldCheck },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/audit', label: 'Audit Logs', icon: FileClock },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed lg:sticky top-0 z-50 h-screen w-64 shrink-0 transform bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-indigo-700 flex items-center justify-center text-white font-bold">A</div>
            <span className="font-semibold tracking-tight">AssetHub</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 text-slate-500"><X size={20} /></button>
        </div>

        <nav className="p-3 overflow-y-auto h-[calc(100vh-4rem)]">
          <p className="px-3 pt-2 pb-1 text-[11px] uppercase tracking-wider text-slate-400">Workspace</p>
          {userNav.filter(n => !n.userOnly || user?.role !== 'admin').map((n) => <NavItem key={n.to} {...n} onClick={onClose} />)}
          {user?.role === 'admin' && (
            <>
              <p className="px-3 pt-5 pb-1 text-[11px] uppercase tracking-wider text-slate-400">Administration</p>
              {adminNav.map((n) => <NavItem key={n.to} {...n} onClick={onClose} />)}
            </>
          )}

          <div className="mt-6 px-3">
            <div className="rounded-xl p-4 bg-gradient-to-br from-brand-600 to-indigo-800 text-white">
              <p className="text-xs opacity-80">Signed in as</p>
              <p className="font-semibold truncate">{user?.name}</p>
              <p className="text-xs opacity-80 truncate">{user?.email}</p>
              <span className="mt-2 inline-block badge bg-white/20 text-white">{user?.role}</span>
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}

function NavItem({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      end
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition my-0.5 ${
          isActive
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-600/20 dark:text-brand-300'
            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
        }`
      }
    >
      <Icon size={18} />
      {label}
    </NavLink>
  );
}
