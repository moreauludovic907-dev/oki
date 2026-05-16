import { useEffect, useState } from 'react';
import { TopBar } from '@/components/TopBar';
import { listQuotes } from '@/lib/db';
import { fmtEUR } from '@/lib/quote';
import { FileText } from 'lucide-react';
import type { Quote } from '@/types';
import type { ScreenName } from '@/App';

export function QuotesListScreen({ onNavigate }: { onNavigate: (s: ScreenName, data?: any) => void }) {
  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    listQuotes().then(setQuotes);
  }, []);

  return (
    <div className="pb-28">
      <TopBar title="Mes devis" />
      <div className="px-5 pt-4">
        {quotes.length === 0 ? (
          <div className="rounded-2xl p-10 glass-soft text-center mt-6">
            <FileText size={32} className="mx-auto mb-3" style={{ color: 'var(--ink-faint)' }} />
            <p className="text-sm" style={{ color: 'var(--ink-dim)' }}>Aucun devis pour l'instant</p>
          </div>
        ) : (
          <div className="space-y-2">
            {quotes.map(q => (
              <button key={q.id} onClick={() => onNavigate('quoteDetail', q.id)}
                className="w-full rounded-2xl p-4 glass-soft flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(184,69,255,0.12)', border: '1px solid rgba(184,69,255,0.2)' }}>
                  <FileText size={18} style={{ color: '#B845FF' }} />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium truncate">{q.clientName || '—'}</p>
                  <p className="text-[11px] font-mono" style={{ color: 'var(--ink-faint)' }}>
                    {q.number} · {q.lines.length} ligne{q.lines.length > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-serif text-base gradient-text">{fmtEUR(q.totalTTC)}</p>
                  <p className="text-[10px]" style={{ color: 'var(--ink-faint)' }}>
                    {new Date(q.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
