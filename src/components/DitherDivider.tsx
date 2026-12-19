import { useEffect, useRef } from 'react';

interface DitherDividerProps {
  seed?: number;
  className?: string;
}

const BAYER_8X8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
] as const;

export function DitherDivider({ seed = 1, className = '' }: DitherDividerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isVisible = true;
    let rafId: number | null = null;
    let lastDraw = 0;
    let lastElapsed = 0;
    const startTime = performance.now();

    const draw = (t: number) => {
      const cssW = Math.round(container.clientWidth);
      const cssH = Math.round(container.clientHeight);
      if (cssW <= 0 || cssH <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(cssW * dpr);
      const height = Math.round(cssH * dpr);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(17, 19, 18, 0.28)';

      const cell = Math.max(1, Math.round(2 * dpr));
      const dot = Math.max(1, Math.round(1.5 * dpr));
      const cols = Math.ceil(width / cell);
      const colTerms = new Float32Array(cols);

      for (let gx = 0; gx < cols; gx++) {
        const px = gx * cell;
        const nx = (px + cell * 0.5) / width;
        const colPos = nx * 12;
        const colIdx = Math.floor(colPos);
        const colLocal = colPos - colIdx;

        const h = Math.sin((colIdx + 1) * 12.9898 + seed * 78.233) * 43758.5453;
        const colRand = 0.28 + 0.72 * (h - Math.floor(h));
        const edgeSoft = Math.pow(Math.sin(Math.PI * colLocal), 0.35);
        const colWeight = 0.25 + 0.75 * colRand * edgeSoft;

        const colBreath = Math.sin(t * 0.45 + colIdx * 1.15 + seed * 2.1) * 0.055;
        const tide = Math.sin(nx * Math.PI * 2.2 - t * 0.3 + seed * 1.7) * 0.032;

        colTerms[gx] = 0.1 + 0.34 * colWeight + colBreath + tide;
      }

      for (let py = 0, gy = 0; py < height; py += cell, gy++) {
        const ny = (py + cell * 0.5) / height;
        const vEnv = Math.pow(Math.sin(Math.PI * ny), 1.35);
        if (vEnv <= 0.01) continue;

        const bayerRow = BAYER_8X8[gy & 7];

        for (let gx = 0; gx < cols; gx++) {
          const density = Math.max(0, vEnv * colTerms[gx]);
          const threshold = (bayerRow[gx & 7] + 0.5) / 64;

          if (density > threshold) {
            ctx.fillRect(gx * cell, py, dot, dot);
          }
        }
      }
    };

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      if (!document.hidden && now - lastDraw >= 75) {
        lastDraw = now;
        lastElapsed = (now - startTime) / 1000;
        draw(lastElapsed);
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!reducedMotion && isVisible && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    draw(0);
    startLoop();

    let resizeObserver: ResizeObserver | null = null;
    const handleResize = () => draw(lastElapsed);

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', handleResize);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && !reducedMotion) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0 },
      );
      intersectionObserver.observe(container);
    }

    return () => {
      stopLoop();
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', handleResize);
      }
      if (intersectionObserver) {
        intersectionObserver.disconnect();
      }
    };
  }, [seed]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`w-full h-[76px] sm:h-[92px] overflow-hidden select-none pointer-events-none ${className}`.trim()}
    >
      <canvas
        ref={canvasRef}
        style={{ imageRendering: 'pixelated' }}
        className="block h-full w-full"
      />
    </div>
  );
}
