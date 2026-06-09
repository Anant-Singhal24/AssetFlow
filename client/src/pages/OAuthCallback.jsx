import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function OAuthCallback() {
  const [params] = useSearchParams();
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    if (!token) { toast.error('OAuth failed'); navigate('/login'); return; }
    loginWithToken(token).then(() => { toast.success('Signed in'); navigate('/dashboard'); }).catch(() => navigate('/login'));
  }, [params]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="h-10 w-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
