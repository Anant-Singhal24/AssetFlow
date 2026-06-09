import { useState } from 'react';
import { Menu, Bell, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../../context/AuthContext';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [openMenu, setOpenMenu] = useState(false);

  const { data } = useQuery({
    queryKey: ['notif-count'],
    queryFn: async () => (await api.get('/notifications')).data,
    refetchInterval: 10000,
  });
  const unread = data?.unread || 0;

  return (
    <header className="h-16 sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        <button onClick={onMenuClick} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden">
          <Menu size={20} />
        </button>
        <div className="hidden sm:block">
          <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back,</p>
          <p className="font-semibold leading-tight">{user?.name}</p>
        </div>

        <div className="flex items-center gap-1 ml-auto">
          <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center">
                {unread}
              </span>
            )}
          </Link>
          <ThemeToggle />
          <div className="relative">
            <button
              onClick={() => setOpenMenu((v) => !v)}
              className="ml-1 h-9 w-9 rounded-full bg-gradient-to-br from-brand-500 to-indigo-700 text-white font-semibold flex items-center justify-center"
            >
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </button>
            {openMenu && (
              <div className="absolute right-0 mt-2 w-48 card py-1 z-50">
                <button
                  onClick={() => { setOpenMenu(false); navigate('/profile'); }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  My Profile
                </button>
                <button
                  onClick={() => { logout(); navigate('/login'); }}
                  className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2"
                >
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
