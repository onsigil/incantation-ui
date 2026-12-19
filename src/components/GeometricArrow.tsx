export function RightTriangle({ className = '' }: { className?: string }) {
  return (
    <svg
      width="7"
      height="9"
      viewBox="0 0 7 9"
      fill="none"
      aria-hidden="true"
      className={`sigil-btn-arrow shrink-0 ${className}`.trim()}
    >
      <path d="M1 1L6 4.5L1 8V1Z" fill="currentColor" />
    </svg>
  );
}

export function LeftTriangle({ className = '' }: { className?: string }) {
  return (
    <svg
      width="6"
      height="8"
      viewBox="0 0 6 8"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      <polygon points="5,0.5 0.5,4 5,7.5" fill="currentColor" />
    </svg>
  );
}

export function DropdownTriangle({
  open = false,
  className = '',
}: {
  open?: boolean;
  className?: string;
}) {
  return (
    <svg
      width="8"
      height="6"
      viewBox="0 0 8 6"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 transition-[transform,color] duration-200 ${
        open ? 'rotate-180 text-[#0A0A0A]' : 'text-[#A0A5A0]'
      } ${className}`.trim()}
    >
      <polygon points="0,1 8,1 4,5.5" fill="currentColor" />
    </svg>
  );
}

export function ExternalArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      <path
        d="M3 9L9 3M4 3H9V8"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function MetricArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      width="32"
      height="24"
      viewBox="0 0 32 24"
      fill="none"
      aria-hidden="true"
      className={`inline-block h-[0.68em] w-auto shrink-0 ${className}`.trim()}
    >
      <path
        d="M2 12H28M20 4L28.5 12L20 20"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
