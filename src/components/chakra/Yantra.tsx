import { useMemo } from 'react';
import type { Chakra } from '@/types';

interface YantraProps {
  chakra: Chakra;
  className?: string;
}

/**
 * The chakra's yantra rendered as scalable SVG for the detail card.
 * Petal ring count mirrors the traditional petal number (capped for
 * legibility), with a distinct centre geometry per chakra.
 */
export function Yantra({ chakra, className }: YantraProps) {
  const col = chakra.colorHex;

  const petals = useMemo(() => {
    const n = Math.min(chakra.petals, 16);
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const mx = 50 + Math.cos(a) * 37;
      const my = 50 + Math.sin(a) * 37;
      return { mx, my, deg: (a * 180) / Math.PI };
    });
  }, [chakra.petals]);

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="none" stroke={col} strokeWidth="0.6" opacity="0.3" />
      {petals.map((p, i) => (
        <ellipse
          key={i}
          cx={p.mx}
          cy={p.my}
          rx="5.5"
          ry="2.2"
          transform={`rotate(${p.deg} ${p.mx} ${p.my})`}
          fill="none"
          stroke={col}
          strokeWidth="0.7"
          opacity="0.6"
        />
      ))}
      <YantraCenter shape={chakra.yantraShape} col={col} />
    </svg>
  );
}

function YantraCenter({ shape, col }: { shape: Chakra['yantraShape']; col: string }) {
  switch (shape) {
    case 'square':
      return <rect x="33" y="33" width="34" height="34" fill="none" stroke={col} strokeWidth="1.5" />;
    case 'crescent':
      return (
        <path
          d="M62 30 A20 20 0 1 0 62 70 A15 15 0 1 1 62 30Z"
          fill="none"
          stroke={col}
          strokeWidth="1.5"
        />
      );
    case 'triangleDown':
      return <polygon points="50,70 30,33 70,33" fill="none" stroke={col} strokeWidth="1.5" />;
    case 'hexagram':
      return (
        <>
          <polygon points="50,27 67,57 33,57" fill="none" stroke={col} strokeWidth="1.3" />
          <polygon points="50,73 33,43 67,43" fill="none" stroke={col} strokeWidth="1.3" />
        </>
      );
    case 'om':
      return (
        <>
          <circle cx="50" cy="50" r="14" fill="none" stroke={col} strokeWidth="1.5" />
          <text x="50" y="57" fontSize="17" textAnchor="middle" fill={col} fontFamily="serif">
            ॐ
          </text>
        </>
      );
    case 'thousandLotus':
      return (
        <>
          <circle cx="50" cy="50" r="10" fill={col} opacity="0.9" />
          <circle cx="50" cy="50" r="18" fill="none" stroke={col} strokeWidth="0.9" opacity="0.65" />
          <circle cx="50" cy="50" r="26" fill="none" stroke={col} strokeWidth="0.6" opacity="0.4" />
        </>
      );
    default:
      return <circle cx="50" cy="50" r="13" fill="none" stroke={col} strokeWidth="1.5" />;
  }
}
