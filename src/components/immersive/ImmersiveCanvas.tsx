import { useEffect, useRef } from 'react';
import type { Chakra } from '@/types';
import { ImmersiveScene } from '@/canvas/ImmersiveScene';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';

interface ImmersiveCanvasProps {
  chakra: Chakra;
  active: boolean;
}

/** The big featured-orb canvas pinned to the top of the immersive view. */
export function ImmersiveCanvas({ chakra, active }: ImmersiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ImmersiveScene | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = new ImmersiveScene(canvas, chakra);
    sceneRef.current = scene;
    scene.resize();
    const onResize = () => scene.resize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When the focused chakra changes, swap it and re-trigger the entry anim.
  useEffect(() => {
    sceneRef.current?.setChakra(chakra);
    sceneRef.current?.resize();
  }, [chakra]);

  useAnimationFrame((dt) => {
    sceneRef.current?.render(dt);
  }, active);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute left-0 right-0 top-0 z-[1] block h-[50vh] max-h-[400px] min-h-[240px] w-full"
    />
  );
}
