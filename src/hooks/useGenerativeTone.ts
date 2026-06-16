import { useCallback, useEffect, useRef, useState } from 'react';
import type { Chakra } from '@/types';

interface AudioNodes {
  ctx: AudioContext;
  oscs: OscillatorNode[];
  gain: GainNode;
  analyser: AnalyserNode;
}

/**
 * Generative drone for a chakra's bija field: a fundamental sine plus a
 * fifth and an octave, gently amplitude-modulated by a slow LFO. Fades
 * in and out so nothing ever clicks. Exposes the analyser so a caller
 * can paint a live waveform.
 */
export function useGenerativeTone() {
  const nodesRef = useRef<AudioNodes | null>(null);
  const fadeTimeoutRef = useRef<number | null>(null);
  const autoStopRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  // Forward declaration so play() and fadeOut() can reference each other.
  const playRef = useRef<((chakra: Chakra) => void) | null>(null);
  const activeChakraRef = useRef<Chakra | null>(null);

  const clearTimers = useCallback(() => {
    if (fadeTimeoutRef.current) {
      clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = null;
    }
    if (autoStopRef.current) {
      clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
  }, []);

  const hardStop = useCallback(() => {
    const n = nodesRef.current;
    if (n) {
      n.oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          /* already stopped */
        }
      });
    }
    nodesRef.current = null;
    activeChakraRef.current = null;
    clearTimers();
    setPlaying(false);
    setActiveId(null);
  }, [clearTimers]);

  const fadeOut = useCallback(() => {
    const n = nodesRef.current;
    if (!n) {
      hardStop();
      return;
    }
    const now = n.ctx.currentTime;
    n.gain.gain.cancelScheduledValues(now);
    n.gain.gain.setValueAtTime(n.gain.gain.value, now);
    n.gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    fadeTimeoutRef.current = window.setTimeout(() => {
      hardStop();
    }, 1500);
  }, [hardStop]);

  const play = useCallback(
    (chakra: Chakra) => {
      clearTimers();
      // Tear down any existing voice first.
      const existing = nodesRef.current;
      if (existing) {
        existing.oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            /* noop */
          }
        });
        nodesRef.current = null;
      }

      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      if (ctx.state === 'suspended') void ctx.resume();

      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      master.connect(analyser);

      const f = chakra.sound.freq;
      const o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.value = f;

      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = f * 1.5;
      const g2 = ctx.createGain();
      g2.gain.value = 0.16;

      const o3 = ctx.createOscillator();
      o3.type = 'sine';
      o3.frequency.value = f * 2;
      const g3 = ctx.createGain();
      g3.gain.value = 0.07;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.1;
      const lg = ctx.createGain();
      lg.gain.value = 0.055;

      o1.connect(master);
      o2.connect(g2);
      g2.connect(master);
      o3.connect(g3);
      g3.connect(master);
      lfo.connect(lg);
      lg.connect(master.gain);

      const now = ctx.currentTime;
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.11, now + 1.6);

      [o1, o2, o3, lfo].forEach((o) => o.start());

      nodesRef.current = { ctx, oscs: [o1, o2, o3, lfo], gain: master, analyser };
      activeChakraRef.current = chakra;
      setPlaying(true);
      setActiveId(chakra.id);

      if (!loopRef.current) {
        autoStopRef.current = window.setTimeout(fadeOut, 16000);
      } else {
        // In loop mode, gently re-voice the field before it would decay,
        // so the tone feels continuous rather than abruptly looped.
        autoStopRef.current = window.setTimeout(() => {
          const c = activeChakraRef.current;
          if (loopRef.current && c && playRef.current) playRef.current(c);
        }, 18000);
      }
    },
    [clearTimers, fadeOut],
  );
  playRef.current = play;

  const toggle = useCallback(
    (chakra: Chakra) => {
      if (playing && activeId === chakra.id) {
        fadeOut();
      } else {
        play(chakra);
      }
    },
    [playing, activeId, fadeOut, play],
  );

  const getAnalyser = useCallback((): AnalyserNode | null => nodesRef.current?.analyser ?? null, []);

  useEffect(() => () => hardStop(), [hardStop]);

  return { playing, activeId, loop, setLoop, play, toggle, stop: fadeOut, getAnalyser };
}
