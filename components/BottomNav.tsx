import { Home, FileText, Users, Mic } from 'lucide-react';
import type { ScreenName } from '@/App';

type Props = {
  active: ScreenName;
  onNavigate: (s: ScreenName) => void;
};

const tabs: Array<{ id: ScreenName; label: string; icon: any; primary?: boolean }> = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'quotes', label: 'Devis', icon: FileText },
  { id: 'field', label: 'Dicter', icon: Mic, primary: true },
  { id: 'clients', label: 'Clients', icon: Users },
];

export function BottomNav({ active, onNavigate }: Props) {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 safe-bottom"
      style={{
        background: 'rgba(7,6,26,0.85)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--line)',
      }}
    >
      <div className="max-w-md mx-auto flex items-center justify-around px-2 pt-2 pb-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = active === t.id;
          if (t.primary) {
            return (
              <button
                key={t.id}
                onClick={() => onNavigate(t.id)}
                className="cta-grad flex flex-col items-center justify-center rounded-2xl w-14 h-14 -mt-6"
                style={{ boxShadow: '0 8px 24px rgba(107,48,232,0.5)' }}
              >
                <Icon size={24} strokeWidth={2.2} />
              </button>
            );
          }
          return (
            <button
              key={t.id}
              onClick={() => onNavigate(t.id)}
              className="flex flex-col items-center gap-1 px-3 py-2"
              style={{ color: isActive ? '#B845FF' : 'var(--ink-faint)' }}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
