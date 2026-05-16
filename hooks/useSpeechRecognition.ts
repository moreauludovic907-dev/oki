import { useCallback, useEffect, useRef, useState } from 'react';

export type SpeechState = 'idle' | 'listening' | 'unsupported' | 'denied' | 'error';

export function useSpeechRecognition(lang = 'fr-FR') {
  const [state, setState] = useState<SpeechState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const recRef = useRef<any>(null);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setState('unsupported'); return; }
    const rec = new SR();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      let final = '';
      let inter = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t + ' ';
        else inter += t;
      }
      if (final) setTranscript(p => (p + ' ' + final).trim());
      setInterim(inter);
    };
    rec.onerror = (e: any) => setState(e.error === 'not-allowed' ? 'denied' : 'error');
    rec.onend = () => { setState(s => (s === 'listening' ? 'idle' : s)); setInterim(''); };
    recRef.current = rec;
    return () => { try { rec.stop(); } catch {} };
  }, [lang]);

  const start = useCallback(() => {
    if (!recRef.current) return;
    setTranscript(''); setInterim('');
    try { recRef.current.start(); setState('listening'); } catch { setState('error'); }
  }, []);

  const stop = useCallback(() => {
    if (!recRef.current) return;
    try { recRef.current.stop(); } catch {}
    setState('idle');
  }, []);

  const reset = useCallback(() => { setTranscript(''); setInterim(''); }, []);

  return { state, transcript, interim, start, stop, reset };
}
