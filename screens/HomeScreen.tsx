import { useEffect, useState } from 'react';
import { TopBar } from '@/components/TopBar';
import { listQuotes } from '@/lib/db';
import { getProfile } from '@/lib/supabase';
import { fmtEUR } from '@/lib/quote';
import { Mic, FileText, TrendingUp, Clock } from 'lucide-react';
import type { Quote, UserProfile } from '@/types';
import type { ScreenName } from '@/App';

export function HomeScreen({ onNavigate }: { onNavigate: (s: ScreenName, data?: any) => void }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    getProfile().then(setProfile);
    listQuotes().then(setQuotes);
  }, []);

  const thisMonth = quotes.filter(q => {
    const d = new Date(q.createdAt);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const totalMonth = thisMonth.reduce((s, q) => s + q.totalTTC, 0);
  const pending = quotes.filter(q => q.status === 'sent').length;

  return (
    <div className="pb-28">
      <TopBar />
      <div className="px-5 pt-4 pb-20">
        <p className="text-sm" style={{ color: 'var(--ink-dim)' }}>{greeting()}</p>
        <h1 className="font-serif text-3xl mb-1" style={{ letterSpacing: '-0.02em' }}>
          {profile?.companyName ? <>Salut, <span className="italic gradient-text">{profile.companyName}</span></> : 'Salut, artisan'}
        </h1>
        <p className="text-sm mb-6" style={{ color: 'var(--ink-dim)' }}>Prêt à dicter un devis ?</p>

        <button onClick={() => onNavigate('field')}
          className="cta-grad w-full py-5 rounded-2xl flex items-center justify-center gap-3 font-semibold mb-6"
          style={{ boxShadow: '0 8px 32px rgba(107,48,232,0.4)' }}>
          <Mic size={20} />
          Nouveau devis vocal
        </button>

        <p className="font-mono text-[9px] font-bold tracking-[0.3em] mb-3" style={{ color: 'var(--ink-faint)' }}>CE MOIS-CI</p>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="rounded-2xl p-4 glass-soft">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={14} style={{ color: '#4A7FFF' }} />
              <span className="text-[10px] font-mono font-bold tracking-wider" style={{ color: 'var(--ink-faint)' }}>CA POTENTIEL</span>
            </div>
            <p className="font-serif text-2xl gradient-text">{fmtEUR(totalMonth)}</p>
            <p className="text-[10px] mt-1" style={{ color: 'var(--ink-dim)' }}>{thisMonth.length} devis</p>
          </div>
          <div className="rounded-2xl p-4 glass-soft">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={14} style={{ color: '#FFC83D' }} />
              <span className="text-[10px] font-mono font-bold tracking-wider" style={{ color: 'var(--ink-faint)' }}>EN ATTENTE</span>
            </div>
            <p className="font-serif text-2xl" style={{ color: '#FFC83D' }}>{pending}</p>
            <p className="text-[10px] mt-1" style={{ color: 'var(--ink-dim)' }}>devis envoyés</p>
          </div>
        </div>

        <p className="font-mono text-[9px] font-bold tracking-[0.3em] mb-3" style={{ color: 'var(--ink-faint)' }}>DERNIERS DEVIS</p>
        {quotes.length === 0 ? (
          <div className="rounded-2xl p-8 glass-soft text-center">
            <FileText size={32} className="mx-auto mb-3" style={{ color: 'var(--ink-faint)' }} />
            <p className="text-sm" style={{ color: 'var(--ink-dim)' }}>Aucun devis pour l'instant</p>
          </div>
        ) : (
          <div className="space-y-2">
            {quotes.slice(0, 5).map(q => (
              <button key={q.id} onClick={() => onNavigate('quoteDetail', q.id)}
                className="w-full rounded-2xl p-4 glass-soft flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(184,69,255,0.12)', border: '1px solid rgba(184,69,255,0.25)' }}>
                  <FileText size={16} style={{ color: '#B845FF' }} />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium truncate">{q.clientName || '—'}</p>
                  <p className="text-[11px] font-mono" style={{ color: 'var(--ink-faint)' }}>{q.number}</p>
                </div>
                <p className="font-serif text-base gradient-text">{fmtEUR(q.totalTTC)}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}
