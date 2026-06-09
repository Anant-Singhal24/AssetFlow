import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Boxes, Mail, Lock, Moon, Sun, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState();
  const [password, setPassword] = useState();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    api.get('/auth/google/status').then((r) => setGoogleEnabled(r.data.enabled)).catch(() => { });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = () => {
    if (!googleEnabled) return toast.error('Google OAuth not configured on server');
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google`;
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white dark:bg-slate-950">
      {/* Left brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-brand-700 via-brand-800 to-indigo-950 text-white overflow-hidden">
        <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 -left-20 h-96 w-96 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur">
              <Boxes size={26} />
            </div>
            <span className="text-2xl font-bold tracking-tight">AssetHub</span>
          </div>
        </div>
        <div className="relative">
          <h1 className="text-4xl xl:text-5xl font-bold leading-tight mb-4">
            Smart asset booking,<br />simplified.
          </h1>
          <p className="text-white/70 max-w-md">
            Manage your organization's inventory, approve bookings, track returns,
            and keep an audit trail — all in one professional dashboard.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
            {[
              { k: 'Real-time', v: 'Inventory tracking' },
              { k: 'Audit', v: 'Logged actions' },
              { k: 'Secure', v: 'JWT & OAuth' },
            ].map((s) => (
              <div key={s.k} className="rounded-xl bg-white/10 backdrop-blur px-3 py-3">
                <p className="text-sm font-semibold">{s.k}</p>
                <p className="text-xs text-white/70">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-white/50">© {new Date().getFullYear()} AssetHub · Built for teams</p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col">
        <div className="flex justify-end p-4">
          <button onClick={toggle} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center px-6 py-8">
          <div className="w-full max-w-md">
            <div className="lg:hidden flex items-center gap-2 mb-6">
              <div className="h-10 w-10 rounded-lg bg-brand-600 text-white flex items-center justify-center"><Boxes size={20} /></div>
              <span className="font-bold text-lg">AssetHub</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">Sign in</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Welcome back. Enter your details to continue.</p>

            <form onSubmit={submit} className="mt-8 space-y-4">
              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    className="input pl-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="input pl-9 pr-9"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? 'Signing in…' : 'Sign in'}
              </button>

              <div className="flex items-center gap-3 text-xs text-slate-400 my-2">
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
                OR CONTINUE WITH
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
              </div>

              <button
                type="button"
                onClick={googleLogin}
                disabled={!googleEnabled}
                title={!googleEnabled ? 'Configure GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in server/.env' : ''}
                className="btn-secondary w-full py-2.5"
              >
                <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.7 4.7-6.2 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.1 6.2 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.1l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.1 6.2 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.1z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.5-5.2l-6.2-5.3C29.4 35 26.9 36 24 36c-5.1 0-9.5-3.3-11.2-8l-6.5 5C9.6 39.7 16.3 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.2 5.3C40.9 35.4 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z" /></svg>
                Continue with Google
              </button>
            </form>

            <p className="text-sm text-slate-500 dark:text-slate-400 mt-6 text-center">
              Don't have an account? <Link to="/register" className="text-brand-600 dark:text-brand-400 font-medium">Sign up</Link>
            </p>

            {/* Demo credentials card */}
            <div className="mt-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-900/40">
              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">Seeded demo accounts</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="font-medium text-slate-700 dark:text-slate-300">Admin</p>
                  <p className="text-slate-500 break-all">admin@asset.assethub</p>
                  <p className="text-slate-500">Admin@12345</p>
                </div>
                <div>
                  <p className="font-medium text-slate-700 dark:text-slate-300">User</p>
                  <p className="text-slate-500 break-all">user@asset.local</p>
                  <p className="text-slate-500">User@12345</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
