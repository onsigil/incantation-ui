import { useEffect, useRef, type ReactNode } from 'react';

export interface DitherFrameProps {
  seed?: number;
  fill?: 'border' | 'full' | 'gradient-right';
  padding?: 'default' | 'compact' | 'tight' | 'none';
  tone?: 'default' | 'subtle' | 'strong';
  className?: string;
  innerClassName?: string;
  children: ReactNode;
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

const SIN_LUT_SIZE = 1024;
const SIN_LUT_MASK = SIN_LUT_SIZE - 1;
const RAD_TO_LUT = SIN_LUT_SIZE / (Math.PI * 2);
const SIN_LUT = new Float32Array(SIN_LUT_SIZE);
for (let i = 0; i < SIN_LUT_SIZE; i++) {
  SIN_LUT[i] = Math.sin((i / SIN_LUT_SIZE) * Math.PI * 2);
}
function fastSin(rad: number): number {
  return SIN_LUT[Math.floor(rad * RAD_TO_LUT) & SIN_LUT_MASK];
}

const PADDING_CLASSES = {
  default: 'p-4 sm:p-[18px]',
  compact: 'p-3 sm:p-4',
  tight: 'p-[7px]',
  none: '',
} as const;

export function DitherFrame({
  seed = 1,
  fill = 'border',
  padding = 'default',
  tone = 'default',
  className = '',
  innerClassName = '',
  children,
}: DitherFrameProps) {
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
    let cachedImageData: ImageData | null = null;
    const startTime = performance.now();
    const frameInterval = fill === 'border' ? 85 : 95;

    const draw = (t: number) => {
      const cssW = Math.round(container.clientWidth);
      const cssH = Math.round(container.clientHeight);
      if (cssW <= 0 || cssH <= 0) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (fill === 'full') {
        const width = cssW;
        const height = cssH;

        if (!cachedImageData || canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          cachedImageData = ctx.createImageData(width, height);
        }

        const data = cachedImageData.data;
        data.fill(0);

        const alpha = tone === 'subtle' ? 88 : 108;
        const baseDensity = tone === 'subtle' ? 0.25 : 0.28;

        for (let py = 0, gy = 0; py < height; py += 2, gy++) {
          const sy = py / 220;
          const bayerRow = BAYER_8X8[gy & 7];
          const rowOffset = py * width;

          for (let px = 0, gx = 0; px < width; px += 2, gx++) {
            const sx = px / 220;
            const waveA = fastSin(sx * 2.1 + sy * 1.5 - t * 0.36 + seed * 1.7);
            const waveB = fastSin((sx - sy) * 2.7 + t * 0.24 + seed * 2.9);
            const density = baseDensity + 0.14 * waveA + 0.08 * waveB;
            const threshold = (bayerRow[gx & 7] + 0.5) / 64;

            if (density > threshold) {
              const idx = (rowOffset + px) * 4;
              data[idx] = 17;
              data[idx + 1] = 19;
              data[idx + 2] = 18;
              data[idx + 3] = alpha;
            }
          }
        }

        ctx.putImageData(cachedImageData, 0, 0);
        return;
      }

      if (fill === 'gradient-right') {
        const width = cssW;
        const height = cssH;

        if (!cachedImageData || canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          cachedImageData = ctx.createImageData(width, height);
        }

        const data = cachedImageData.data;
        data.fill(0);

        const curveExp = tone === 'subtle' ? 1.9 : tone === 'strong' ? 1.55 : 1.75;
        const peakDensity = tone === 'subtle' ? 0.72 : tone === 'strong' ? 0.92 : 0.84;
        const baseAlpha = tone === 'subtle' ? 0.12 : tone === 'strong' ? 0.22 : 0.16;
        const rampAlpha = tone === 'subtle' ? 0.3 : tone === 'strong' ? 0.5 : 0.42;
        const isDarkTheme =
          typeof document !== 'undefined' &&
          document.documentElement.dataset.consoleTheme === 'dark';
        const pr = isDarkTheme ? 236 : 17;
        const pg = isDarkTheme ? 240 : 19;
        const pb = isDarkTheme ? 236 : 18;
        const alphaScale = isDarkTheme ? 0.72 : 1;

        for (let py = 0, gy = 0; py < height; py += 2, gy++) {
          const sy = py / 96;
          const bayerRow = BAYER_8X8[gy & 7];

          for (let px = 0, gx = 0; px < width; px += 2, gx++) {
            const nx = (px + 1) / width;
            if (nx <= 0.26) continue;

            const progress = (nx - 0.26) / 0.74;
            const sx = px / 140;
            const waveA = fastSin(sx * 1.9 + sy * 1.5 - t * 0.44 + seed * 1.7);
            const waveB = fastSin((sx - sy) * 2.5 + t * 0.28 + seed * 2.9);
            const waveOffset = reducedMotion
              ? 0
              : (0.09 * waveA + 0.05 * waveB) * Math.pow(progress, 0.9);
            const density = Math.pow(progress, curveExp) * peakDensity + waveOffset;
            const threshold = (bayerRow[gx & 7] + 0.5) / 64;

            if (density > threshold) {
              const alpha = Math.round((baseAlpha + progress * rampAlpha) * alphaScale * 255);
              for (let dy = 0; dy < 2 && py + dy < height; dy++) {
                const rowOffset = (py + dy) * width;
                for (let dx = 0; dx < 2 && px + dx < width; dx++) {
                  const idx = (rowOffset + px + dx) * 4;
                  data[idx] = pr;
                  data[idx + 1] = pg;
                  data[idx + 2] = pb;
                  data[idx + 3] = alpha;
                }
              }
            }
          }
        }

        ctx.putImageData(cachedImageData, 0, 0);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(cssW * dpr);
      const height = Math.round(cssH * dpr);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle =
        tone === 'strong'
          ? 'rgba(17, 19, 18, 0.46)'
          : tone === 'subtle'
            ? 'rgba(17, 19, 18, 0.22)'
            : 'rgba(17, 19, 18, 0.28)';

      const cell = Math.max(1, Math.round(2 * dpr));
      const dot = Math.max(1, Math.round(1.4 * dpr));
      const insetPx = Math.round(14 * dpr);

      for (let py = 0, gy = 0; py < height; py += cell, gy++) {
        const ny = (py + cell * 0.5) / height;
        const bayerRow = BAYER_8X8[gy & 7];

        for (let px = 0, gx = 0; px < width; px += cell, gx++) {
          if (
            px > insetPx &&
            px < width - insetPx &&
            py > insetPx &&
            py < height - insetPx
          ) {
            continue;
          }

          const nx = (px + cell * 0.5) / width;
          const waveA = Math.sin(nx * Math.PI * 3.1 + ny * Math.PI * 2.2 - t * 0.42 + seed * 1.7);
          const waveB = Math.sin((nx - ny) * Math.PI * 4.0 + t * 0.28 + seed * 2.9);
          const density =
            (tone === 'strong' ? 0.4 : 0.28) +
            (tone === 'strong' ? 0.16 : 0.14) * waveA +
            0.08 * waveB;
          const threshold = (bayerRow[gx & 7] + 0.5) / 64;

          if (density > threshold) {
            ctx.fillRect(px, py, dot, dot);
          }
        }
      }
    };

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      if (!document.hidden && now - lastDraw >= frameInterval) {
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

    let themeObserver: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
      themeObserver = new MutationObserver(() => draw(lastElapsed));
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-console-theme'],
      });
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
      if (themeObserver) {
        themeObserver.disconnect();
      }
    };
  }, [seed, fill, tone]);

  const paddingCls = PADDING_CLASSES[padding];
  const surfaceCls = fill === 'gradient-right' ? 'bg-white' : 'bg-[#F4F6F3]';

  return (
    <div
      ref={containerRef}
      className={`relative ${surfaceCls} ${paddingCls} overflow-hidden ${className}`.trim()}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ imageRendering: 'pixelated' }}
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
      <div className={`relative z-10 ${innerClassName}`.trim()}>{children}</div>
    </div>
  );
}
