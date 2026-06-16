import { useEffect, useRef } from 'react';
import type { Chakra } from '@/types';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { dpr } from '@/lib/math';

interface SoundPlayerProps {
  chakra: Chakra;
  playing: boolean;
  loop: boolean;
  getAnalyser: () => AnalyserNode | null;
  onToggle: () => void;
  onToggleLoop: () => void;
}

/**
 * The generative-tone player row: play/pause with a pulsing ring, a live
 * waveform painted from the analyser, the frequency-field label, and a
 * loop toggle.
 */
export function SoundPlayer({
  chakra,
  playing,
  loop,
  getAnalyser,
  onToggle,
  onToggleLoop,
}: SoundPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bufRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useAnimationFrame(() => {
    const canvas = canvasRef.current;
    const analyser = getAnalyser();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const d = dpr();
    if (canvas.width !== W * d || canvas.height !== H * d) {
      canvas.width = W * d;
      canvas.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    ctx.clearRect(0, 0, W, H);
    if (!playing || !analyser) {
      // Flat resting line.
      ctx.strokeStyle = `${chakra.colorHex}55`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, H / 2);
      ctx.lineTo(W, H / 2);
      ctx.stroke();
      return;
    }
    if (!bufRef.current || bufRef.current.length !== analyser.frequencyBinCount) {
      bufRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
    const data = bufRef.current;
    analyser.getByteTimeDomainData(data);
    ctx.strokeStyle = chakra.colorHex;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
      const v = data[i] / 128;
      const y = (v * H) / 2;
      const x = (i * W) / data.length;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }, true);

  // Reset resting line color when chakra changes.
  useEffect(() => {
    bufRef.current = null;
  }, [chakra.id]);

  const isThisPlaying = playing;

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={onToggle}
        aria-label={isThisPlaying ? `Pause ${chakra.sanskrit} tone` : `Play ${chakra.sanskrit} tone`}
        className={`relative flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full ${
          isThisPlaying ? 'is-playing' : ''
        }`}
        style={{ border: `1px solid ${chakra.colorHex}73`, color: chakra.colorHex }}
      >
        <span
          className="sound-ring absolute inset-0 rounded-full border"
          style={{ borderColor: chakra.colorHex }}
        />
        {isThisPlaying ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
            <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      <div className="flex-1">
        <canvas ref={canvasRef} className="block h-14 w-full" />
        <p className="mt-1 text-[11px] tracking-wide text-white/35">{chakra.sound.label}</p>
      </div>

      <button
        onClick={onToggleLoop}
        className={`ctrl-btn flex-shrink-0 rounded-full px-3 py-2 text-[10px] uppercase tracking-[.2em] text-white/50 ${
          loop ? 'active' : ''
        }`}
      >
        Loop: {loop ? 'On' : 'Off'}
      </button>
    </div>
  );
}
