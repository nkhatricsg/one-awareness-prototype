# One Awareness — The Chakra Gateway

An interactive, non-dual Chakra Mandala built in **React + TypeScript + Tailwind CSS** (Vite).
Seven gates of light, each a doorway back to the awareness they appear within.

## Run it

```bash
npm install
npm run dev      # start the dev server (Vite)
npm run build    # typecheck + production build
npm run preview  # preview the production build
```

Open the local URL Vite prints (usually http://localhost:5173).

## What's here

- **Gateway** — the living mandala: seven luminous orbs along a glowing
  kundalini column, a faint body silhouette, drifting particles, parallax,
  hover-reactive orbs, drag-along-the-column navigation, and a "breathe"
  mode. Tap or drag to a gate to open the immersive view.
- **Immersive view** — a full-screen layer that rises from below. A large,
  alive featured orb (mega-halo, counter-rotating rings, orbiting sparks,
  yantra geometry drawing on) sits above a swipeable, scrollable detail
  card with the bija mantra, associations, the non-dual pointer, the
  yantra, and a generative tone player with a live waveform. Swipe
  left/right between gates, swipe down (or Escape) to return.
- **Now / Reflections / You** — calmer placeholder tabs that share the
  app's state (saved pointers, visited gates, last gate rested with).

## Architecture

```
src/
  canvas/         Imperative 60fps render engines (no React in the hot path)
    MandalaScene.ts      the mandala: orbs, column, silhouette, particles
    ImmersiveScene.ts    the featured single-orb scene
  components/
    chakra/       Mandala (canvas + hit areas), ChakraCard, Yantra, SoundPlayer
    immersive/    ImmersiveView (gestures/nav), ImmersiveCanvas
    tabs/         Now, Gateway, Reflections, You
    SacredGeo.tsx, TabBar.tsx
  data/           chakras.ts — the seven gates + daily invitations
  hooks/          useAnimationFrame, useGenerativeTone, useSwipe, useAccent
  lib/            math.ts (lerp/ease/color), store.tsx (app state context)
  types/          shared TypeScript types
  App.tsx         shell: tab crossfade + immersive + tab bar
```

The guiding split: **React owns structure and state; plain canvas classes
own animation.** Each frame, the React layer hands a small mutable state
object to a scene and asks it to render — keeping React reconciliation out
of the animation loop entirely.

See the response that generated this project for the full **Architecture &
Next Steps** notes (FlutterFlow + Rive migration path, further mandala
ideas).
