import { useEffect, useRef } from 'react';

const GAP = 28;
const RADIUS = 180;
const TAU = Math.PI * 2;
/** The ambient wave is slow, so 30fps looks the same as 60 at half the work. */
const FRAME_MS = 1000 / 30;
/** Dots are grouped into this many opacity levels and filled once per level. */
const LEVELS = 12;
const MIN_ALPHA = 0.07;
const MAX_ALPHA = 0.55;

/**
 * A quiet grid of dots behind the page. Dots breathe slowly and lean away
 * from the pointer. Falls back to a still grid when reduced motion is on.
 *
 * Kept light on purpose: the canvas is drawn at 1 device pixel per CSS pixel
 * (the dots are too faint and small to need more), frames are capped at 30fps,
 * drawing pauses while the tab is hidden, and dots are batched into a handful
 * of fills instead of one per dot.
 */
function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dark = window.matchMedia('(prefers-color-scheme: dark)');

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let rgb = '26, 26, 26';
    const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 };

    const readColor = () => {
      rgb =
        getComputedStyle(document.documentElement).getPropertyValue('--dot-rgb').trim() ||
        rgb;
    };

    const draw = (t: number) => {
      const still = reduce.matches;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = `rgb(${rgb})`;

      if (still) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      } else {
        pointer.x += (pointer.tx - pointer.x) * 0.2;
        pointer.y += (pointer.ty - pointer.y) * 0.2;
      }

      const drift = still ? 0 : (window.scrollY * 0.15) % GAP;
      const ox = (width % GAP) / 2;
      const oy = (height % GAP) / 2 - drift;
      const cols = Math.ceil(width / GAP) + 1;
      const rows = Math.ceil(height / GAP) + 2;

      // Matches the CSS mask (ellipse 80% x 75% at 50% 45%): dots past its
      // edge are invisible, so skip them.
      const cx = width * 0.5;
      const cy = height * 0.45;
      const rx2 = (width * 0.8) ** 2;
      const ry2 = (height * 0.75) ** 2;

      const paths: Path2D[] = [];
      for (let k = 0; k < LEVELS; k++) paths.push(new Path2D());

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          let x = ox + i * GAP;
          let y = oy + j * GAP;
          if ((x - cx) ** 2 / rx2 + (y - cy) ** 2 / ry2 > 1) continue;

          const wave = still
            ? 0.5
            : (Math.sin(x * 0.011 + t * 0.0006) + Math.sin(y * 0.014 - t * 0.0005)) * 0.25 +
              0.5;
          let alpha = MIN_ALPHA + wave * 0.08;
          let r = 0.9;

          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < RADIUS * RADIUS && d2 > 1e-6) {
            const d = Math.sqrt(d2);
            const f = 1 - d / RADIUS;
            const e = f * f;
            alpha += e * 0.4;
            r += e * 1.3;
            x += (dx / d) * e * 7;
            y += (dy / d) * e * 7;
          }

          const level = Math.min(
            LEVELS - 1,
            Math.floor(((alpha - MIN_ALPHA) / (MAX_ALPHA - MIN_ALPHA)) * LEVELS),
          );
          const path = paths[level];
          path.moveTo(x + r, y);
          path.arc(x, y, r, 0, TAU);
        }
      }

      for (let k = 0; k < LEVELS; k++) {
        ctx.globalAlpha = MIN_ALPHA + ((k + 0.5) / LEVELS) * (MAX_ALPHA - MIN_ALPHA);
        ctx.fill(paths[k]);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      if (t - last < FRAME_MS) return;
      last = t;
      draw(t);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (reduce.matches) draw(0);
      else if (!document.hidden) frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      if (reduce.matches) draw(0);
    };

    const onMove = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      // Jump straight to the pointer on first contact instead of sweeping in.
      if (pointer.x < -1e3) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
      if (reduce.matches) draw(0);
    };
    const onLeave = () => {
      pointer.tx = pointer.x = -1e4;
      pointer.ty = pointer.y = -1e4;
      if (reduce.matches) draw(0);
    };
    const onScheme = () => {
      readColor();
      if (reduce.matches) draw(0);
    };

    readColor();
    resize();
    start();

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    document.addEventListener('visibilitychange', start);
    dark.addEventListener('change', onScheme);
    reduce.addEventListener('change', start);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      document.removeEventListener('visibilitychange', start);
      dark.removeEventListener('change', onScheme);
      reduce.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={ref} className="dot-field" aria-hidden="true" />;
}

export default DotField;
