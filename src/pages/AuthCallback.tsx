import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { AuthCallbackSEO } from '../components/SEO/PageSEO';

export function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuth = async () => {
      try {
        // FIRST: Check for OAuth code parameter (from redirect)
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const next = urlParams.get('next') || '/';

        if (code) {
          console.log('Auth callback: exchanging code for session');
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);

          if (error) {
            console.error('Auth callback: exchange error', error);
            navigate('/login?error=auth_failed');
            return;
          }

          if (data.session) {
            console.log('Auth callback: session created', data.session.user.email);
            // Wait for session to be fully established in auth context
            // by polling getSession until it returns the new session
            let attempts = 0;
            const maxAttempts = 10;
            while (attempts < maxAttempts) {
              const { data: { session: currentSession } } = await supabase.auth.getSession();
              if (currentSession?.user?.id === data.session.user.id) {
                console.log('Auth callback: session confirmed in auth context');
                break;
              }
              await new Promise(resolve => setTimeout(resolve, 100));
              attempts++;
            }
            // Clear URL params before navigation
            window.history.replaceState(null, '', window.location.pathname);
            navigate(next);
            return;
          }
        }

        // SECOND: Fall back to existing session check (for already-authenticated users)
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
          console.log('Auth callback: existing session found', session.user.email);
          // Clear URL params before navigation
          window.history.replaceState(null, '', window.location.pathname);
          navigate('/');
          return;
        }

        // No code, no session - auth failed
        navigate('/login?error=auth_failed');
      } catch (err) {
        console.error('Auth callback error:', err);
        navigate('/login?error=auth_failed');
      }
    };

    handleAuth();
  }, [navigate]);

  return (
    <>
      <AuthCallbackSEO />
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4" />
        <p className="text-slate-600">Signing you in...        </p>
      </div>
    </div>
    </>
  );
}