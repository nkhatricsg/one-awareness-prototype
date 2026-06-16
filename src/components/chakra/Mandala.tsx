import { useEffect, useRef } from 'react';
import { CHAKRAS } from '@/data/chakras';
import { MandalaScene, type MandalaSceneState } from '@/canvas/MandalaScene';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { rgbStr } from '@/lib/math';
import { useAppStore } from '@/lib/store';

interface MandalaProps {
  active: boolean;
}

/**
 * The interactive Mandala. Owns the canvas + MandalaScene, mirrors orb
 * positions into invisible hit-areas for tap/keyboard access, and wires
 * pointer parallax + column-drag navigation.
 */
export function Mandala({ active }: MandalaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<MandalaScene | null>(null);

  const { openImmersive, immersiveOpen, immersiveIndex, breatheMode } = useAppStore();

  // Keep the latest store values available to the RAF loop without
  // re-subscribing the animation each render.
  const stateRef = useRef<MandalaSceneState>({
    pointerX: 0.5,
    pointerY: 0.5,
    breatheMode: false,
    focusIdx: -1,
    immersiveOpen: false,
  });
  stateRef.current.breatheMode = breatheMode;
  stateRef.current.focusIdx = immersiveOpen ? immersiveIndex : -1;
  stateRef.current.immersiveOpen = immersiveOpen;

  // Init scene once.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = new MandalaScene(canvas, CHAKRAS);
    sceneRef.current = scene;
    scene.resize();
    positionHits();

    const onResize = () => {
      scene.resize();
      positionHits();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-layout when this tab becomes active (canvas may have been 0-sized).
  useEffect(() => {
    if (active && sceneRef.current) {
      sceneRef.current.resize();
      positionHits();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  function positionHits() {
    const scene = sceneRef.current;
    const hits = hitsRef.current;
    if (!scene || !hits) return;
    const layout = scene.getLayout();
    Array.from(hits.children).forEach((el, i) => {
      const p = layout[i];
      if (!p) return;
      const s = p.baseRadius * 4;
      const node = el as HTMLElement;
      node.style.width = `${s}px`;
      node.style.height = `${s}px`;
      node.style.left = `${p.x - s / 2}px`;
      node.style.top = `${p.y - s / 2}px`;
    });
  }

  // Render loop — only runs while the gateway tab is showing.
  useAnimationFrame((dt) => {
    sceneRef.current?.render(dt, stateRef.current);
  }, active);

  // Pointer parallax + hover detection.
  const onPointerMove = (e: React.PointerEvent) => {
    stateRef.current.pointerX = e.clientX / window.innerWidth;
    stateRef.current.pointerY = e.clientY / window.innerHeight;
    const scene = sceneRef.current;
    if (scene && !dragRef.current.dragging) {
      // Highlight nearest orb only when pointer is near the column.
      const nearX = Math.abs(e.clientX - window.innerWidth / 2) < window.innerWidth * 0.22;
      scene.setHover(nearX ? scene.nearestToY(e.clientY) : -1);
    }
  };

  // Column drag navigation.
  const dragRef = useRef({ startY: 0, dragging: false, focus: -1, last: -1 });

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { startY: e.clientY, dragging: false, focus: -1, last: -1 };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onColumnMove = (e: React.PointerEvent) => {
    if (!e.buttons) return;
    const d = dragRef.current;
    if (Math.abs(e.clientY - d.startY) > 14) d.dragging = true;
    if (!d.dragging) return;
    const scene = sceneRef.current;
    if (!scene) return;
    const best = scene.nearestToY(e.clientY);
    if (best !== -1 && best !== d.last) {
      d.last = best;
      d.focus = best;
      scene.setHover(best);
      scene.pulseBodyGlow(best);
    }
  };

  const onPointerUp = () => {
    const d = dragRef.current;
    if (d.dragging && d.focus !== -1) openImmersive(d.focus);
    dragRef.current = { startY: 0, dragging: false, focus: -1, last: -1 };
  };

  const handleOrbActivate = (idx: number) => {
    const scene = sceneRef.current;
    const drawn = scene?.getDrawn(idx);
    if (scene && drawn) scene.spawnWisps(drawn.x, drawn.y, rgbStr(CHAKRAS[idx].rgb), 18);
    openImmersive(idx);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full cursor-crosshair"
        onPointerMove={(e) => {
          onPointerMove(e);
          onColumnMove(e);
        }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      />
      <div ref={hitsRef} className="pointer-events-none absolute inset-0">
        {CHAKRAS.map((c, i) => (
          <button
            key={c.id}
            className="pointer-events-auto absolute rounded-full focus-visible:bg-white/5"
            style={{ WebkitTapHighlightColor: 'transparent' }}
            aria-label={`${c.sanskrit} — ${c.english}`}
            onClick={(e) => {
              e.stopPropagation();
              handleOrbActivate(i);
            }}
          />
        ))}
      </div>
    </>
  );
}
