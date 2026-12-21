import { useEffect, useMemo, useRef } from 'react';

export interface DitherMaskProps {
  value: string;
  prefixLength?: number;
  suffixLength?: number;
  maskWidth?: number;
  animated?: boolean;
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

const MASK_HEIGHT = 14;
const BLOCK_SIZE = 2;

function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function splitMaskedValue(
  value: string,
  prefixLength: number,
  suffixLength: number,
): { prefix: string; suffix: string } {
  if (!value) return { prefix: '', suffix: '' };
  const safePrefix = Math.max(0, prefixLength);
  const safeSuffix = Math.max(0, suffixLength);
  if (value.length <= safePrefix + safeSuffix + 2) {
    const p = Math.min(3, Math.ceil(value.length / 3));
    const s = Math.min(2, Math.max(0, value.length - p - 2));
    return {
      prefix: value.slice(0, p),
      suffix: s > 0 ? value.slice(value.length - s) : '',
    };
  }
  return {
    prefix: value.slice(0, safePrefix),
    suffix: safeSuffix > 0 ? value.slice(value.length - safeSuffix) : '',
  };
}

export function DitherMask({
  value,
  prefixLength = 7,
  suffixLength = 4,
  maskWidth = 64,
  animated = true,
  className = '',
}: DitherMaskProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { prefix, suffix } = useMemo(
    () => splitMaskedValue(value, prefixLength, suffixLength),
    [value, prefixLength, suffixLength],
  );

  const { seedA, seedB } = useMemo(() => {
    const h1 = fnv1a(value);
    const h2 = fnv1a(`${value}:sigil`);
    return {
      seedA: (h1 % 1000) / 100,
      seedB: (h2 % 1000) / 100,
    };
  }, [value]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = Math.max(16, Math.round(maskWidth));
    const height = MASK_HEIGHT;
    const dpr = Math.max(1, Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animated && !reducedMotion;

    const cols = Math.ceil(width / BLOCK_SIZE);
    const rows = Math.ceil(height / BLOCK_SIZE);

    let isDark =
      typeof document !== 'undefined' &&
      document.documentElement.dataset.consoleTheme === 'dark';
    let isVisible = true;
    let rafId: number | null = null;
    let lastDraw = 0;
    const startTime = performance.now();

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const r = isDark ? 236 : 10;
      const g = isDark ? 240 : 10;
      const b = isDark ? 236 : 10;

      for (let row = 0; row < rows; row++) {
        const ny = (row + 0.5) / rows;
        const vEnv = Math.max(0, 1 - Math.pow(Math.abs(ny - 0.5) * 2, 1.7));

        for (let col = 0; col < cols; col++) {
          const nx = (col + 0.5) / cols;
          const hLeft = smoothstep(0, 0.22, nx);
          const hRight = smoothstep(0, 0.22, 1 - nx);
          const hEnv = hLeft * hRight;

          // Subtle glyph-cluster modulation so the band reads like blurred characters.
          const cluster =
            0.78 +
            0.22 * Math.sin(nx * 24 + seedA + t * 0.9) +
            0.12 * Math.cos(ny * 7.5 + seedB - nx * 11 - t * 0.55);

          const drift = 0.08 * Math.sin(col * 0.7 + row * 1.1 + seedA + t * 1.15);
          const density = Math.max(0, Math.min(1, hEnv * (0.28 + 0.78 * vEnv) * cluster + drift));
          const threshold = (BAYER_8X8[row & 7][col & 7] + 0.5) / 64;

          if (density > threshold) {
            const strength = Math.min(1, (density - threshold) / 0.55);
            const alpha = 0.22 + strength * 0.62;
            ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
            ctx.fillRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
          }
        }
      }
    };

    draw(0);

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number) => {
      if (!isVisible || !shouldAnimate) {
        rafId = null;
        return;
      }
      if (now - lastDraw >= 100) {
        lastDraw = now;
        draw((now - startTime) * 0.001);
      }
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (shouldAnimate && isVisible && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              isVisible = Boolean(entry?.isIntersecting);
              if (isVisible) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.05 },
          )
        : null;
    observer?.observe(canvas);

    const themeObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            const nextDark = document.documentElement.dataset.consoleTheme === 'dark';
            if (nextDark !== isDark) {
              isDark = nextDark;
              draw((performance.now() - startTime) * 0.001);
            }
          })
        : null;
    if (themeObserver && typeof document !== 'undefined') {
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-console-theme'],
      });
    }

    startLoop();

    return () => {
      stopLoop();
      observer?.disconnect();
      themeObserver?.disconnect();
    };
  }, [maskWidth, animated, seedA, seedB]);

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono tabular-nums select-none whitespace-nowrap ${className}`.trim()}
    >
      {prefix && <span>{prefix}</span>}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          width: `${Math.max(16, Math.round(maskWidth))}px`,
          height: `${MASK_HEIGHT}px`,
          imageRendering: 'pixelated',
        }}
        className="block shrink-0"
      />
      <span className="sr-only">redacted</span>
      {suffix && <span>{suffix}</span>}
    </span>
  );
}
