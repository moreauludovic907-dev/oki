import type { QuoteLine } from '@/types';
import { uid } from './quote';
import { config, isAnthropicConfigured } from './config';

export type ParsedQuote = {
  clientName: string | null;
  lines: QuoteLine[];
  notes: string | null;
};

export async function parseDictationToQuote(transcript: string): Promise<ParsedQuote> {
  if (!transcript.trim()) return { clientName: null, lines: [], notes: null };

  if (isAnthropicConfigured()) {
    try {
      const Anthropic = (await import('@anthropic-ai/sdk')).default;
      const client = new Anthropic({ apiKey: config.anthropicKey, dangerouslyAllowBrowser: true });
      const msg = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1000,
        system: `Tu transformes une dictée vocale d'artisan BTP en JSON. Format : {"client_name":string|null,"lines":[{"label":string,"quantity":number,"unit":string,"unitPrice":number,"vatRate":5.5|10|20}],"notes":string|null}. Réponds UNIQUEMENT en JSON.`,
        messages: [{ role: 'user', content: transcript }],
      });
      const text = msg.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
      const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
      return {
        clientName: parsed.client_name ?? null,
        lines: (parsed.lines ?? []).map((l: any) => ({
          id: uid(),
          label: l.label,
          quantity: Number(l.quantity) || 1,
          unit: l.unit || 'u',
          unitPrice: Number(l.unitPrice) || 0,
          vatRate: Number(l.vatRate) || 10,
        })),
        notes: parsed.notes ?? null,
      };
    } catch (e) {
      console.warn('AI failed, using local parser', e);
    }
  }
  return mockParse(transcript);
}

function mockParse(transcript: string): ParsedQuote {
  const t = transcript.toLowerCase();
  const lines: QuoteLine[] = [];
  const patterns: Array<[RegExp, string]> = [
    [/(\d+(?:[.,]\d+)?)\s*(?:m[èe]tres?|m)\s+de\s+([a-zà-ÿ\s]+?)(?=[,.]|et\s|\d|$)/gi, 'm'],
    [/(\d+(?:[.,]\d+)?)\s*heures?\s+(?:de\s+)?([a-zà-ÿ\s]+?)(?=[,.]|et\s|\d|$)/gi, 'h'],
    [/(\d+(?:[.,]\d+)?)\s*m[2²]\s+de\s+([a-zà-ÿ\s]+?)(?=[,.]|et\s|\d|$)/gi, 'm²'],
    [/(\d+(?:[.,]\d+)?)\s*jours?\s+(?:de\s+)?([a-zà-ÿ\s]+?)(?=[,.]|et\s|\d|$)/gi, 'j'],
  ];
  for (const [rx, unit] of patterns) {
    let m;
    while ((m = rx.exec(t)) !== null) {
      const qty = parseFloat(m[1].replace(',', '.'));
      const label = m[2].trim().replace(/\s+/g, ' ');
      if (label.length > 1 && label.length < 80) {
        lines.push({ id: uid(), label: cap(label), quantity: qty, unit, unitPrice: 0, vatRate: 10 });
      }
    }
  }
  const pose = t.match(/pose(?:\s+de)?\s+([a-zà-ÿ\s\-]+?)(?=[,.]+(?:et|avec|\d|$))/i);
  if (pose) lines.push({ id: uid(), label: 'Pose ' + cap(pose[1].trim()), quantity: 1, unit: 'forfait', unitPrice: 0, vatRate: 10 });
  if (/d[ée]placement/i.test(t)) lines.push({ id: uid(), label: 'Déplacement', quantity: 1, unit: 'forfait', unitPrice: 0, vatRate: 10 });
  const vatM = t.match(/tva\s*(?:à|de)?\s*(\d+(?:[.,]\d+)?)/i);
  if (vatM) {
    const vat = parseFloat(vatM[1].replace(',', '.'));
    if ([5.5, 10, 20].includes(vat)) lines.forEach(l => l.vatRate = vat);
  }
  let clientName: string | null = null;
  const cM = transcript.match(/(?:pour|client)\s+(?:m\.?|monsieur|mme|madame)?\s*([A-ZÀ-Ÿ][a-zà-ÿ]+(?:\s+[A-ZÀ-Ÿ][a-zà-ÿ]+)?)/i);
  if (cM) clientName = cM[1].trim();
  if (lines.length === 0) {
    lines.push({ id: uid(), label: cap(transcript.trim().slice(0, 80)), quantity: 1, unit: 'u', unitPrice: 0, vatRate: 10 });
  }
  return { clientName, lines, notes: null };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
