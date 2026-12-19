import { useEffect, useRef, useState } from 'react';

interface LogoProps {
  className?: string;
}

export const SIGIL_ICON_PATHS = [
  'M0 0 H44 V22 H22 V44 H0 Z',
  'M78 0 H100 V22 L78 44 H56 V22 Z',
  'M22 56 H44 V78 L22 100 H0 V78 Z',
  'M78 56 H100 V100 H56 V78 H78 Z',
] as const;

export const SIGIL_WORDMARK_PATHS = [
  'M178.09558823529412 49.84191176470588C177.75367647058823 37.64705882352941 168.12316176470588 30.352941176470587 154.50367647058823 30.352941176470587C140.7702205882353 30.352941176470587 131.36764705882354 37.41911764705882 131.36764705882354 48.189338235294116C131.36764705882354 57.07904411764706 137.18014705882354 62.89154411764706 148.69117647058823 65.45588235294117L158.5496323529412 67.62132352941177C163.67830882352942 68.7610294117647 167.09742647058823 70.6985294117647 167.09742647058823 74.80147058823529C167.09742647058823 79.53125 162.4246323529412 82.4375 155.0735294117647 82.4375C147.4375 82.4375 142.82169117647058 79.36029411764706 142.13786764705884 72.92095588235294H130.0C130.8547794117647 85.85661764705883 141.1121323529412 92.35294117647058 155.24448529411765 92.35294117647058C169.09191176470588 92.35294117647058 179.40625 85.62867647058823 179.40625 74.11764705882352C179.40625 65.51286764705883 173.82169117647058 60.27022058823529 162.4246323529412 57.705882352941174L152.1672794117647 55.42647058823529C146.69669117647058 54.17279411764706 143.4485294117647 51.893382352941174 143.4485294117647 47.90441176470588C143.4485294117647 43.40257352941176 148.00735294117646 40.32536764705882 154.61764705882354 40.32536764705882C161.62683823529412 40.32536764705882 166.2996323529412 44.02941176470588 166.41360294117646 49.84191176470588Z',
  'M185.08 31.26 H197.33 V91.44 H185.08 Z',
  'M185.08 7.56 H197.33 V20.06 H185.08 Z',
  'M232.45955882352945 116.05882352941177C247.7886029411765 116.05882352941177 259.983455882353 108.82169117647058 259.983455882353 91.21323529411764V31.264705882352942H247.95955882352945V41.06617647058823H247.5606617647059C245.3952205882353 36.90625 240.72242647058826 30.352941176470587 229.83823529411768 30.352941176470587C215.19301470588238 30.352941176470587 204.65073529411768 42.43382352941176 204.65073529411768 61.23897058823529C204.65073529411768 80.04411764705883 214.22426470588238 91.78308823529412 229.72426470588238 91.78308823529412C238.44301470588238 91.78308823529412 244.31250000000003 87.96507352941177 247.61764705882354 81.63970588235294H247.84558823529414V91.44117647058823C247.84558823529414 101.07169117647058 242.09007352941177 106.14338235294117 232.51654411764707 106.14338235294117C225.3933823529412 106.14338235294117 219.92279411764707 103.29411764705883 218.44117647058826 97.48161764705883H206.18933823529414C207.55698529411768 109.22058823529412 217.6433823529412 116.05882352941177 232.45955882352945 116.05882352941177ZM232.34558823529414 81.52573529411764C222.2591911764706 81.52573529411764 217.01654411764707 73.54779411764706 217.01654411764707 61.35294117647059C217.01654411764707 49.158088235294116 222.43014705882354 40.838235294117645 232.57352941176472 40.838235294117645C242.14705882352945 40.838235294117645 247.84558823529414 48.24632352941176 247.84558823529414 61.35294117647059C247.84558823529414 74.23161764705881 242.14705882352945 81.52573529411764 232.34558823529414 81.52573529411764Z',
  'M268.45 31.26 H280.70 V91.44 H268.45 Z',
  'M268.45 7.56 H280.70 V20.06 H268.45 Z',
  'M301.12683823529414 7.558823529411768H288.87500000000006V91.44117647058823H301.12683823529414Z',
] as const;

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

function cellHash(gx: number, gy: number, seed: number): number {
  let h =
    Math.imul(gx, 374761393) ^
    Math.imul(gy, 668265263) ^
    Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Geometric 4-quadrant Sigil rune mark (exact paths from sigil_logo_light.svg).
 */
export function SigilMark({ className = 'h-5 w-5' }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      role="img"
      aria-label="Sigil mark"
      className={className}
    >
      <g fill="currentColor">
        {SIGIL_ICON_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/**
 * Full Sigil lockup (icon + wordmark) rendered via currentColor.
 */
export function SigilLogo({ className = 'h-6 w-auto' }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-8.00 -8.00 317.13 132.06"
      fill="none"
      role="img"
      aria-label="Sigil"
      className={className}
    >
      <g fill="currentColor">
        {SIGIL_ICON_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g fill="currentColor">
        {SIGIL_WORDMARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/**
 * Pure-black navbar Sigil lockup with a one-shot Bayer 4x4 ordered-dither sweep on hover.
 */
export function DitherSigilLogo({ className = 'h-[25px] w-auto text-black' }: LogoProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const hasPlayedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const triggerDitherSweep = () => {
    if (hasPlayedRef.current) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || typeof Path2D === 'undefined') return;

    const targetEl = container.querySelector('svg') ?? container;
    const rect = targetEl.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    // Match <SigilLogo viewBox="-8.00 -8.00 317.13 132.06" preserveAspectRatio="xMidYMid meet">
    const VB_X = -8;
    const VB_Y = -8;
    const VB_W = 317.13;
    const VB_H = 132.06;
    const scale = Math.min(width / VB_W, height / VB_H);
    const padX = (width - VB_W * scale) * 0.5;
    const padY = (height - VB_H * scale) * 0.5;

    offCtx.setTransform(scale, 0, 0, scale, padX - VB_X * scale, padY - VB_Y * scale);
    offCtx.fillStyle = '#000000';
    for (const d of SIGIL_ICON_PATHS) {
      offCtx.fill(new Path2D(d));
    }
    for (const d of SIGIL_WORDMARK_PATHS) {
      offCtx.fill(new Path2D(d));
    }

    const src = offCtx.getImageData(0, 0, width, height).data;
    const outImg = ctx.createImageData(width, height);
    const out = outImg.data;
    const cell = Math.max(1, Math.round(dpr * 1.25));
    const duration = 700;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    hasPlayedRef.current = true;
    setPlaying(true);

    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const bandWidth = 0.30;
      const margin = bandWidth + 0.07;
      const waveCenter = progress * (1 + margin * 2) - margin;
      const timeStep = Math.floor((now - start) / 45);

      for (let py = 0; py < height; py++) {
        const gy = (py / cell) | 0;
        const by = gy & 3;
        const rowJitter = (cellHash(gy, 17, 3) - 0.5) * 0.11;
        const rowOffset = py * width * 4;
        for (let px = 0; px < width; px++) {
          const idx = rowOffset + px * 4;
          const srcAlpha = src[idx + 3];
          const t = Math.max(
            0,
            1 - Math.abs(px / width - (waveCenter + rowJitter)) / bandWidth,
          );
          const band = t * t * (3 - 2 * t);

          if (srcAlpha === 0) {
            if (band > 0.32) {
              const left = Math.max(0, px - cell);
              const right = Math.min(width - 1, px + cell);
              const up = Math.max(0, py - cell);
              const down = Math.min(height - 1, py + cell);
              const nearEdge =
                src[(py * width + left) * 4 + 3] > 150 ||
                src[(py * width + right) * 4 + 3] > 150 ||
                src[(up * width + px) * 4 + 3] > 150 ||
                src[(down * width + px) * 4 + 3] > 150;
              const gx = (px / cell) | 0;

              if (nearEdge && cellHash(gx, gy, timeStep + 91) < (band - 0.32) * 0.24) {
                out[idx] = 0;
                out[idx + 1] = 0;
                out[idx + 2] = 0;
                out[idx + 3] = 215;
                continue;
              }
            }
            out[idx + 3] = 0;
            continue;
          }

          if (band <= 0.001) {
            out[idx] = src[idx];
            out[idx + 1] = src[idx + 1];
            out[idx + 2] = src[idx + 2];
            out[idx + 3] = srcAlpha;
            continue;
          }

          const gx = (px / cell) | 0;
          const keepThreshold = 1 - 0.84 * band;
          const bayer = (BAYER_4X4[by][gx & 3] + 0.5) / 16;
          const noise = cellHash(gx, gy, timeStep);
          const threshold = bayer * 0.56 + noise * 0.44;

          if (keepThreshold > threshold) {
            out[idx] = src[idx];
            out[idx + 1] = src[idx + 1];
            out[idx + 2] = src[idx + 2];
            out[idx + 3] = srcAlpha;
          } else {
            out[idx + 3] = 0;
          }
        }
      }

      ctx.putImageData(outImg, 0, 0);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setPlaying(false);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const handleMouseLeave = () => {
    hasPlayedRef.current = false;
  };

  return (
    <span
      ref={containerRef}
      onMouseEnter={triggerDitherSweep}
      onMouseLeave={handleMouseLeave}
      className="relative inline-flex items-center"
    >
      <SigilLogo
        className={`${className} transition-none ${
          playing ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          playing ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </span>
  );
}
