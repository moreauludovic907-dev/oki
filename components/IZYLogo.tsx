export function IZYLogo({ size = 36, withText = false }: { size?: number; withText?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="rounded-xl flex items-center justify-center cta-grad"
        style={{ width: size, height: size, boxShadow: '0 0 20px rgba(107,48,232,0.5)' }}
      >
        <svg viewBox="0 0 24 24" width={size * 0.55} height={size * 0.55} fill="none">
          <circle cx="6" cy="6" r="2" fill="white" />
          <path d="M6 10 V18" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M11 10 L13 18 L15 13 L17 18 L19 10" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </div>
      {withText && (
        <div className="flex items-baseline">
          <span className="font-serif text-lg">IZY</span>
          <span className="font-serif italic ml-1 text-lg gradient-text">Work</span>
        </div>
      )}
    </div>
  );
}
