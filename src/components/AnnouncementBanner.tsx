import { useEffect, useRef, useState, type RefObject } from 'react';
import { RightTriangle } from './GeometricArrow';
import { Tooltip } from './Overlays';
import { Link } from '../lib/LinkProvider';

export interface AnnouncementBannerProps {
  id?: string;
  badge?: string;
  message?: string;
  ctaLabel?: string;
  to?: string;
  href?: string;
  accent?: string;
  dismissible?: boolean;
  persistDismiss?: boolean;
  onDismiss?: () => void;
  className?: string;
}

export const DEFAULT_ANNOUNCEMENT: Required<
  Omit<AnnouncementBannerProps, 'href' | 'onDismiss' | 'className'>
> = {
  id: 'sigil-inference-api-preview',
  badge: 'Inference API',
  message: 'Frontier open-weight models with Zero Data Retention. sigil/icon-1-flash (1M context) training now.',
  ctaLabel: 'Get your API key',
  to: '/',
  accent: '#146AFF',
  dismissible: true,
  persistDismiss: true,
};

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

function parseHexRgb(hex: string): readonly [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 6) {
    const n = Number.parseInt(clean, 16);
    if (!Number.isNaN(n)) {
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  return [20, 106, 255];
}

function BannerDitherCanvas({
  hostRef,
  accent,
}: {
  hostRef: RefObject<HTMLDivElement | null>;
  accent: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const [ar, ag, ab] = parseHexRgb(accent);

    let isVisible = true;
    let rafId: number | null = null;
    let lastDraw = 0;
    let lastElapsed = 0;
    let cachedImageData: ImageData | null = null;
    const startTime = performance.now();

    const draw = (t: number) => {
      const width = Math.round(host.clientWidth);
      const height = Math.round(host.clientHeight);
      if (width <= 0 || height <= 0) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (!cachedImageData || canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        cachedImageData = ctx.createImageData(width, height);
      }

      const data = cachedImageData.data;
      data.fill(0);

      const wingWidth = width < 640 ? Math.min(64, width * 0.16) : Math.min(240, width * 0.24);
      if (wingWidth < 24) {
        ctx.putImageData(cachedImageData, 0, 0);
        return;
      }

      for (let py = 0, gy = 0; py < height; py += 2, gy++) {
        const bayerRow = BAYER_8X8[gy & 7];
        const sy = py / 48;

        for (let px = 0, gx = 0; px < width; px += 2, gx++) {
          const distEdge = Math.min(px, width - 1 - px);
          if (distEdge >= wingWidth) {
            // Jump straight to the right wing to keep CPU work minimal.
            const rightStart = Math.ceil((width - wingWidth) / 2) * 2;
            if (rightStart > px) {
              px = rightStart - 2;
              gx = (rightStart >> 1) - 1;
            }
            continue;
          }

          const fade = 1 - distEdge / wingWidth;
          const sx = px / 68;
          const waveA = fastSin(sx * 1.9 + sy * 1.4 - t * 0.48);
          const waveB = fastSin((sx - sy) * 2.4 + t * 0.30);
          const density =
            fade * fade * 0.68 +
            (reducedMotion ? 0 : (0.12 * waveA + 0.06 * waveB) * fade);
          const threshold = (bayerRow[gx & 7] + 0.5) / 64;

          if (density > threshold) {
            const useAccent = ((gx * 7 + gy * 13) & 15) === 0 && fade > 0.32;
            const cr = useAccent ? ar : 255;
            const cg = useAccent ? ag : 255;
            const cb = useAccent ? ab : 255;
            const ca = useAccent
              ? Math.round((0.22 + fade * 0.32) * 255)
              : Math.round((0.07 + fade * 0.19) * 255);

            for (let dy = 0; dy < 2 && py + dy < height; dy++) {
              const rowOffset = (py + dy) * width;
              for (let dx = 0; dx < 2 && px + dx < width; dx++) {
                const idx = (rowOffset + px + dx) * 4;
                data[idx] = cr;
                data[idx + 1] = cg;
                data[idx + 2] = cb;
                data[idx + 3] = ca;
              }
            }
          }
        }
      }

      ctx.putImageData(cachedImageData, 0, 0);
    };

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible || reducedMotion) return;
      if (now - lastDraw >= 95) {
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

    draw(0);

    const ro = new ResizeObserver(() => draw(lastElapsed));
    ro.observe(host);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          draw(lastElapsed);
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 },
    );
    io.observe(host);

    startLoop();

    return () => {
      ro.disconnect();
      io.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [hostRef, accent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block pointer-events-none select-none absolute inset-0 h-full w-full"
    />
  );
}

function readDismissed(storageKey: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(storageKey) === '1';
  } catch {
    return false;
  }
}

export function AnnouncementBanner({
  id = DEFAULT_ANNOUNCEMENT.id,
  badge = DEFAULT_ANNOUNCEMENT.badge,
  message = DEFAULT_ANNOUNCEMENT.message,
  ctaLabel = DEFAULT_ANNOUNCEMENT.ctaLabel,
  to = DEFAULT_ANNOUNCEMENT.to,
  href,
  accent = DEFAULT_ANNOUNCEMENT.accent,
  dismissible = DEFAULT_ANNOUNCEMENT.dismissible,
  persistDismiss = DEFAULT_ANNOUNCEMENT.persistDismiss,
  onDismiss,
  className = '',
}: AnnouncementBannerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const storageKey = `sigil-announcement-dismissed:${id}`;
  const [dismissed, setDismissed] = useState<boolean>(() =>
    persistDismiss ? readDismissed(storageKey) : false,
  );

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    if (persistDismiss) {
      try {
        window.sessionStorage.setItem(storageKey, '1');
      } catch {
        // Ignore storage failures in restricted browsing contexts.
      }
    }
    onDismiss?.();
  };

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        style={{ backgroundColor: accent }}
        className="h-[6px] w-[6px] shrink-0"
      />
      {badge && (
        <span className="bg-white/10 border border-white/18 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white shrink-0">
          {badge}
          <span className="sr-only">: </span>
        </span>
      )}
      <span className="text-[13px] sm:text-[13.5px] leading-[1.35] text-white/90 tracking-[-0.01em]">
        {message}
      </span>
      {ctaLabel && (
        <span className="inline-flex items-center gap-1.5 text-[13px] sm:text-[13.5px] font-medium text-white underline underline-offset-4 decoration-white/40 group-hover:decoration-white transition-colors shrink-0">
          <span>{ctaLabel}</span>
          <RightTriangle className="transition-transform duration-200 group-hover:translate-x-[2px] motion-reduce:transition-none" />
        </span>
      )}
    </>
  );

  const linkClass =
    'group inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center pr-8 sm:pr-10 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4';

  return (
    <div
      ref={hostRef}
      role="region"
      aria-label="Announcement"
      className={`relative ${/\bz-/.test(className) ? '' : 'z-[45] '}bg-[#0A0A0A] text-white border-b border-white/12 overflow-hidden ${className}`.trim()}
    >
      <BannerDitherCanvas hostRef={hostRef} accent={accent} />

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 py-2.5 min-h-[42px] flex items-center justify-center">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {innerContent}
          </a>
        ) : (
          <Link to={to} className={linkClass}>
            {innerContent}
          </Link>
        )}

        {dismissible && (
          <Tooltip
            content="Dismiss"
            placement="bottom"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2"
          >
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss announcement"
              className="p-1.5 text-white/55 hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                fill="none"
                aria-hidden="true"
                className="block"
              >
                <path
                  d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
              </svg>
            </button>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
