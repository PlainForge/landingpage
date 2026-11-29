import { useEffect, useRef } from 'react';

const GAP = 28;
const RADIUS = 180;
const TAU = Math.PI * 2;

/**
 * A quiet grid of dots behind the page. Dots breathe slowly and lean away
 * from the pointer. Falls back to a still grid when reduced motion is on.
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
        pointer.x += (pointer.tx - pointer.x) * 0.12;
        pointer.y += (pointer.ty - pointer.y) * 0.12;
      }

      const drift = still ? 0 : (window.scrollY * 0.15) % GAP;
      const ox = (width % GAP) / 2;
      const oy = (height % GAP) / 2 - drift;
      const cols = Math.ceil(width / GAP) + 1;
      const rows = Math.ceil(height / GAP) + 2;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          let x = ox + i * GAP;
          let y = oy + j * GAP;

          const wave = still
            ? 0.5
            : (Math.sin(x * 0.011 + t * 0.0006) + Math.sin(y * 0.014 - t * 0.0005)) * 0.25 +
              0.5;
          let alpha = 0.07 + wave * 0.08;
          let r = 0.9;

          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < RADIUS && d > 0.001) {
            const f = 1 - d / RADIUS;
            const e = f * f;
            alpha += e * 0.4;
            r += e * 1.3;
            x += (dx / d) * e * 7;
            y += (dy / d) * e * 7;
          }

          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      draw(t);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduce.matches) draw(0);
      else frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    dark.addEventListener('change', onScheme);
    reduce.addEventListener('change', start);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      dark.removeEventListener('change', onScheme);
      reduce.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={ref} className="dot-field" aria-hidden="true" />;
}

export default DotField;
