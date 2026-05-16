import { useEffect, useState } from 'react';
import { Mic, X, Check, Sparkles } from 'lucide-react';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { queryPermission, requestPermission } from '@/lib/permissions';
import { parseDictationToQuote } from '@/lib/ai';
import { newQuoteNumber, uid, finalizeQuote } from '@/lib/quote';
import { saveQuote } from '@/lib/db';
import type { ScreenName } from '@/App';

export function FieldScreen({ onNavigate }: { onNavigate: (s: ScreenName, data?: any) => void }) {
  const speech = useSpeechRecognition('fr-FR');
  const [permGranted, setPermGranted] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    queryPermission('microphone').then(s => setPermGranted(s === 'granted'));
  }, []);

  const handleStart = async () => {
    if (!permGranted) {
      const result = await requestPermission('microphone');
      if (result === 'granted') {
        setPermGranted(true);
        setTimeout(() => speech.start(), 200);
      }
      return;
    }
    speech.start();
  };

  const handleValidate = async () => {
    const fullText = (speech.transcript + ' ' + speech.interim).trim();
    if (!fullText) return;
    speech.stop();
    setProcessing(true);
    try {
      const parsed = await parseDictationToQuote(fullText);
      const now = new Date().toISOString();
      const quote = finalizeQuote({
        id: uid(),
        number: newQuoteNumber(),
        clientName: parsed.clientName || 'Nouveau client',
        lines: parsed.lines,
        notes: parsed.notes || undefined,
        status: 'draft',
        createdAt: now,
        updatedAt: now,
      });
      await saveQuote(quote);
      onNavigate('quoteDetail', quote.id);
    } catch (e) {
      console.error(e);
      alert('Erreur lors de la création du devis.');
    } finally {
      setProcessing(false);
    }
  };

  const liveText = (speech.transcript + ' ' + speech.interim).trim();
  const listening = speech.state === 'listening';

  return (
    <div className="fixed inset-0 z-30 flex flex-col" style={{ background: '#050414' }}>
      <div className="safe-top px-4 pt-3 pb-2 flex items-center justify-between">
        <button onClick={() => onNavigate('home')}
          className="w-10 h-10 rounded-full glass-soft flex items-center justify-center">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <p className="font-mono text-[10px] font-bold tracking-[0.3em] mb-3" style={{ color: 'var(--ink-faint)' }}>
          {speech.state === 'unsupported' ? 'NON SUPPORTÉ' : listening ? '● ÉCOUTE EN COURS' : processing ? '⚡ ANALYSE…' : 'MODE TERRAIN'}
        </p>

        {!liveText && !processing && (
          <>
            <h1 className="font-serif text-4xl mb-2" style={{ letterSpacing: '-0.02em' }}>
              Parle, <span className="italic gradient-text">je rédige</span>.
            </h1>
            <p className="text-sm mb-8" style={{ color: 'var(--ink-dim)' }}>
              Ex : "Pose PAC Daikin, 8h main d'œuvre, TVA 10%"
            </p>
          </>
        )}

        {liveText && (
          <div className="w-full max-w-md mb-8 rounded-3xl p-6 glass">
            <p className="font-mono text-[9px] font-bold tracking-[0.15em] mb-3" style={{ color: 'var(--ink-faint)' }}>CE QUE TU DIS</p>
            <p className="font-serif text-lg leading-relaxed">
              {speech.transcript}
              <span style={{ color: 'var(--ink-faint)' }}>{speech.interim ? ' ' + speech.interim : ''}</span>
            </p>
          </div>
        )}

        {!processing && speech.state !== 'unsupported' && (
          <button onClick={listening ? speech.stop : handleStart}
            className="relative w-32 h-32 rounded-full flex items-center justify-center mb-6"
            style={{
              background: listening ? 'linear-gradient(135deg, #FF5555 0%, #B845FF 100%)' : 'linear-gradient(135deg, #1E5BFF 0%, #B845FF 100%)',
              boxShadow: listening ? '0 0 80px rgba(255,85,85,0.6)' : '0 0 60px rgba(184,69,255,0.5)',
            }}>
            {listening && <span className="absolute inset-0 rounded-full animate-ping" style={{ background: 'rgba(255,85,85,0.3)' }} />}
            <Mic size={48} strokeWidth={1.8} />
          </button>
        )}

        {processing && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-20 h-20 rounded-full cta-grad flex items-center justify-center animate-pulse">
              <Sparkles size={32} />
            </div>
            <p className="text-sm" style={{ color: 'var(--ink-dim)' }}>IZY analyse ta dictée…</p>
          </div>
        )}

        {speech.state === 'unsupported' && (
          <div className="max-w-md text-sm rounded-2xl p-4 border"
            style={{ background: 'rgba(255,80,80,0.08)', borderColor: 'rgba(255,80,80,0.3)' }}>
            La dictée vocale n'est pas supportée par ce navigateur. Ouvre IZY sur Chrome (Android) ou Safari (iOS).
          </div>
        )}
      </div>

      <div className="safe-bottom px-5 pb-6 pt-2">
        {liveText && !listening && !processing && (
          <div className="flex gap-3">
            <button onClick={speech.reset} className="flex-1 py-4 rounded-2xl glass-soft font-semibold text-sm">
              Effacer
            </button>
            <button onClick={handleValidate} className="cta-grad flex-1 py-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2">
              <Check size={18} />
              Créer le devis
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
