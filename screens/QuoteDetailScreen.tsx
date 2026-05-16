import { useEffect, useState } from 'react';
import { TopBar } from '@/components/TopBar';
import { getQuote, saveQuote } from '@/lib/db';
import { getProfile } from '@/lib/supabase';
import { computeTotals, fmtEUR, uid } from '@/lib/quote';
import { downloadQuotePDF } from '@/lib/pdf';
import { Plus, Trash2, Download, Send } from 'lucide-react';
import type { Quote, QuoteLine, UserProfile } from '@/types';
import type { ScreenName } from '@/App';

export function QuoteDetailScreen({ quoteId, onNavigate }: { quoteId: string; onNavigate: (s: ScreenName, data?: any) => void }) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    getQuote(quoteId).then(q => q && setQuote(q));
    getProfile().then(setProfile);
  }, [quoteId]);

  if (!quote) return <div className="min-h-screen flex items-center justify-center"><p style={{ color: 'var(--ink-dim)' }}>Chargement…</p></div>;

  const updateLine = (id: string, patch: Partial<QuoteLine>) => {
    setQuote((q) => {
      if (!q) return q;
      const lines = q.lines.map(l => l.id === id ? { ...l, ...patch } : l);
      return { ...q, lines, ...computeTotals(lines) };
    });
  };

  const addLine = () => {
    setQuote((q) => {
      if (!q) return q;
      const lines = [...q.lines, { id: uid(), label: '', quantity: 1, unit: 'u', unitPrice: 0, vatRate: 10 }];
      return { ...q, lines, ...computeTotals(lines) };
    });
  };

  const removeLine = (id: string) => {
    setQuote((q) => {
      if (!q) return q;
      const lines = q.lines.filter(l => l.id !== id);
      return { ...q, lines, ...computeTotals(lines) };
    });
  };

  const save = async () => {
    if (!quote) return;
    await saveQuote({ ...quote, updatedAt: new Date().toISOString() });
  };

  const send = async () => {
    if (!quote) return;
    const updated: Quote = { ...quote, status: 'sent', updatedAt: new Date().toISOString() };
    await saveQuote(updated);
    setQuote(updated);
    alert('Devis marqué comme envoyé.');
  };

  return (
    <div className="pb-32">
      <TopBar title={quote.number} onBack={() => { save(); onNavigate('home'); }} />

      <div className="px-5 pt-4">
        <div className="rounded-2xl p-4 mb-4 glass-soft">
          <label className="font-mono text-[9px] font-bold tracking-[0.15em] block mb-1.5" style={{ color: 'var(--ink-faint)' }}>CLIENT</label>
          <input type="text" value={quote.clientName}
            onChange={(e) => setQuote({ ...quote, clientName: e.target.value })}
            placeholder="Nom du client"
            className="w-full bg-transparent text-base font-medium outline-none" />
        </div>

        <p className="font-mono text-[9px] font-bold tracking-[0.3em] mb-2" style={{ color: 'var(--ink-faint)' }}>
          PRESTATIONS · {quote.lines.length}
        </p>

        <div className="space-y-3 mb-4">
          {quote.lines.map(l => (
            <div key={l.id} className="rounded-2xl p-4 glass-soft">
              <div className="flex items-start gap-2 mb-3">
                <input type="text" value={l.label}
                  onChange={(e) => updateLine(l.id, { label: e.target.value })}
                  placeholder="Désignation"
                  className="flex-1 bg-transparent text-sm font-medium outline-none" />
                <button onClick={() => removeLine(l.id)} className="text-red-400"><Trash2 size={16} /></button>
              </div>
              <div className="grid grid-cols-12 gap-2">
                <input type="number" step="0.01" value={l.quantity}
                  onChange={(e) => updateLine(l.id, { quantity: parseFloat(e.target.value) || 0 })}
                  className="col-span-3 rounded-xl px-2 py-2 text-sm text-center outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line)' }} />
                <select value={l.unit || 'u'} onChange={(e) => updateLine(l.id, { unit: e.target.value })}
                  className="col-span-2 rounded-xl px-2 py-2 text-sm outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line)', color: 'white' }}>
                  <option value="u">u</option>
                  <option value="h">h</option>
                  <option value="m">m</option>
                  <option value="m²">m²</option>
                  <option value="j">j</option>
                  <option value="forfait">fft</option>
                </select>
                <input type="number" step="0.01" value={l.unitPrice}
                  onChange={(e) => updateLine(l.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                  className="col-span-4 rounded-xl px-2 py-2 text-sm text-right outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line)' }} />
                <select value={l.vatRate} onChange={(e) => updateLine(l.id, { vatRate: parseFloat(e.target.value) })}
                  className="col-span-3 rounded-xl px-2 py-2 text-sm outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line)', color: 'white' }}>
                  <option value="5.5">5,5%</option>
                  <option value="10">10%</option>
                  <option value="20">20%</option>
                </select>
              </div>
              <div className="text-right mt-2 text-xs font-mono" style={{ color: 'var(--ink-dim)' }}>
                Total : <span className="font-semibold gradient-text">{fmtEUR(l.quantity * l.unitPrice)}</span>
              </div>
            </div>
          ))}
        </div>

        <button onClick={addLine} className="w-full py-3 rounded-2xl glass-soft flex items-center justify-center gap-2 text-sm font-semibold mb-5">
          <Plus size={16} />
          Ajouter une ligne
        </button>

        <div className="rounded-2xl p-5 mb-5 glass">
          <div className="flex justify-between text-sm mb-2">
            <span style={{ color: 'var(--ink-dim)' }}>Total HT</span>
            <span className="font-medium">{fmtEUR(quote.totalHT)}</span>
          </div>
          <div className="flex justify-between text-sm mb-3">
            <span style={{ color: 'var(--ink-dim)' }}>TVA</span>
            <span className="font-medium">{fmtEUR(quote.totalVAT)}</span>
          </div>
          <div className="flex justify-between items-baseline pt-3 border-t" style={{ borderColor: 'var(--line-strong)' }}>
            <span className="text-sm font-semibold">Total TTC</span>
            <span className="font-serif text-2xl gradient-text">{fmtEUR(quote.totalTTC)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <button onClick={async () => { await save(); downloadQuotePDF(quote, profile); }}
            className="w-full py-3.5 rounded-2xl glass-soft flex items-center justify-center gap-2 text-sm font-semibold">
            <Download size={16} />
            Télécharger le PDF
          </button>
          {quote.status === 'draft' && (
            <button onClick={send} className="cta-grad w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-semibold text-sm">
              <Send size={16} />
              Marquer comme envoyé
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
