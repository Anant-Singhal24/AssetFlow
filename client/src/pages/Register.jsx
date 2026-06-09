import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { Boxes } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    api.get('/auth/google/status').then((r) => setGoogleEnabled(r.data.enabled)).catch(() => { });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const googleSignUp = () => {
    if (!googleEnabled) return toast.error('Google OAuth not configured on server');
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="w-full max-w-md card p-8">
        <div className="flex items-center gap-2 mb-6">
          <div className="h-10 w-10 rounded-lg bg-brand-600 text-white flex items-center justify-center"><Boxes size={20} /></div>
          <span className="font-bold text-lg">AssetHub</span>
        </div>
        <h2 className="text-2xl font-bold">Create an account</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Start managing assets in seconds.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className="label">Full name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div><label className="label">Password</label><input type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} /></div>
          <button disabled={loading} className="btn-primary w-full py-2.5">{loading ? 'Creating…' : 'Create account'}</button>

          <div className="flex items-center gap-3 text-xs text-slate-400 my-2">
            <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
            OR CONTINUE WITH
            <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
          </div>

          <button
            type="button"
            onClick={googleSignUp}
            disabled={!googleEnabled}
            title={!googleEnabled ? 'Configure GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in server/.env' : ''}
            className="btn-secondary w-full py-2.5"
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.7 4.7-6.2 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.1 6.2 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.1l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.1 6.2 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.1z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.5-5.2l-6.2-5.3C29.4 35 26.9 36 24 36c-5.1 0-9.5-3.3-11.2-8l-6.5 5C9.6 39.7 16.3 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.2 5.3C40.9 35.4 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z" />
            </svg>
            Continue with Google
          </button>
        </form>

        <p className="text-sm text-slate-500 dark:text-slate-400 mt-6 text-center">
          Already have an account? <Link to="/login" className="text-brand-600 dark:text-brand-400 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
