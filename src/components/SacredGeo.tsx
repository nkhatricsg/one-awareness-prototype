interface SacredGeoProps {
  variant?: 'full' | 'triangle' | 'minimal';
}

/** Faint background sacred geometry used behind the static tab screens. */
export function SacredGeo({ variant = 'full' }: SacredGeoProps) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.05]"
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {variant === 'full' && (
        <>
          <circle cx="200" cy="200" r="160" stroke="white" strokeWidth=".5" fill="none" />
          <circle cx="200" cy="200" r="120" stroke="white" strokeWidth=".5" fill="none" />
          <circle cx="200" cy="200" r="80" stroke="white" strokeWidth=".5" fill="none" />
          <polygon points="200,40 351,290 49,290" stroke="white" strokeWidth=".5" fill="none" />
          <polygon points="200,360 49,110 351,110" stroke="white" strokeWidth=".5" fill="none" />
        </>
      )}
      {variant === 'triangle' && (
        <>
          <circle cx="200" cy="200" r="160" stroke="white" strokeWidth=".5" fill="none" />
          <circle cx="200" cy="200" r="120" stroke="white" strokeWidth=".5" fill="none" />
          <polygon points="200,40 351,290 49,290" stroke="white" strokeWidth=".5" fill="none" />
        </>
      )}
      {variant === 'minimal' && (
        <>
          <circle cx="200" cy="200" r="140" stroke="white" strokeWidth=".5" fill="none" />
          <circle cx="200" cy="200" r="90" stroke="white" strokeWidth=".5" fill="none" />
        </>
      )}
    </svg>
  );
}
