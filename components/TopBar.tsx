import { ArrowLeft } from 'lucide-react';
import { IZYLogo } from './IZYLogo';

type Props = {
  title?: string;
  onBack?: () => void;
  right?: React.ReactNode;
};

export function TopBar({ title, onBack, right }: Props) {
  return (
    <div
      className="sticky top-0 z-30 safe-top px-4 py-3 flex items-center justify-between"
      style={{
        background: 'rgba(7,6,26,0.75)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--line)',
      }}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {onBack ? (
          <button onClick={onBack} className="w-9 h-9 rounded-full glass-soft flex items-center justify-center flex-shrink-0">
            <ArrowLeft size={18} />
          </button>
        ) : (
          <IZYLogo size={32} />
        )}
        {title && <h1 className="font-serif text-lg truncate">{title}</h1>}
      </div>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  );
}
