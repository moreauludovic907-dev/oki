import { useState } from 'react';
import { IZYLogo } from '@/components/IZYLogo';
import { signIn, signUp } from '@/lib/supabase';

export function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError('');
    if (!email || !password) { setError('Email et mot de passe requis'); return; }
    setLoading(true);
    try {
      if (mode === 'signup') await signUp(email, password, company || 'Mon entreprise');
      else await signIn(email, password);
      onLogin();
    } catch (e: any) {
      setError(e?.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-8">
      <div className="w-full max-w-md screen-enter">
        <div className="flex justify-center mb-6">
          <IZYLogo size={64} />
        </div>
        <h1 className="font-serif text-4xl text-center mb-2" style={{ letterSpacing: '-0.02em' }}>
          {mode === 'signup' ? <>Bienvenue sur <span className="italic gradient-text">IZY</span></> : <>Re-bienvenue <span className="italic gradient-text">artisan</span></>}
        </h1>
        <p className="text-center text-sm mb-6" style={{ color: 'var(--ink-dim)' }}>
          {mode === 'signup' ? 'Crée ton compte en 30 secondes' : 'Connecte-toi'}
        </p>

        <div className="rounded-2xl p-3 mb-4 border" style={{ background: 'rgba(255,200,61,0.1)', borderColor: 'rgba(255,200,61,0.3)' }}>
          <p className="text-xs" style={{ color: '#FFD777' }}>
            🚧 Mode démo local — tes données restent sur ton appareil.
          </p>
        </div>

        <div className="space-y-3 mb-4">
          {mode === 'signup' && (
            <input type="text" placeholder="Nom de ton entreprise" value={company} onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-2xl px-4 py-3.5 text-sm glass-soft outline-none" />
          )}
          <input type="email" placeholder="Email pro" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl px-4 py-3.5 text-sm glass-soft outline-none" />
          <input type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            className="w-full rounded-2xl px-4 py-3.5 text-sm glass-soft outline-none" />
        </div>

        {error && <p className="text-xs mb-3 text-center" style={{ color: '#FF6B6B' }}>{error}</p>}

        <button onClick={submit} disabled={loading} className="cta-grad w-full py-4 rounded-2xl font-semibold text-sm mb-3 disabled:opacity-50">
          {loading ? '…' : mode === 'signup' ? 'Créer mon compte' : 'Se connecter'}
        </button>
        <button onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
          className="w-full text-xs text-center" style={{ color: 'var(--ink-dim)' }}>
          {mode === 'signup' ? "J'ai déjà un compte" : 'Créer un compte'}
        </button>
      </div>
    </div>
  );
}
