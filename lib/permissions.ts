export type PermName = 'microphone' | 'camera';
export type PermStatus = 'granted' | 'denied' | 'prompt' | 'unsupported';

export async function requestPermission(name: PermName): Promise<PermStatus> {
  try {
    if (name === 'microphone') {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach(t => t.stop());
      return 'granted';
    }
    if (name === 'camera') {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      s.getTracks().forEach(t => t.stop());
      return 'granted';
    }
  } catch {
    return 'denied';
  }
  return 'denied';
}

export async function queryPermission(name: PermName): Promise<PermStatus> {
  if (!('permissions' in navigator)) return 'prompt';
  try {
    const r = await (navigator as any).permissions.query({ name });
    return r.state as PermStatus;
  } catch {
    return 'prompt';
  }
}

export const permRationale: Record<PermName, { title: string; body: string; icon: string }> = {
  microphone: {
    title: 'Active ton micro',
    body: 'IZY a besoin du micro pour transcrire ta dictée sur le chantier.',
    icon: '🎤',
  },
  camera: {
    title: 'Active ta caméra',
    body: 'Prends une photo du chantier pour le joindre au devis.',
    icon: '📸',
  },
};
