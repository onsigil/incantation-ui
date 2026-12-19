import { DitherFrame } from './DitherFrame';
import { SigilMark } from './SigilLogo';
import { Link } from '../lib/LinkProvider';

export interface ArticleCardProps {
  to: string;
  image: string;
  alt: string;
  tag: string;
  title: string;
  excerpt?: string;
  meta?: string;
  badgeColor: string;
  badgeInk: string;
  seed?: number;
  className?: string;
}

export function ArticleCard({
  to,
  image,
  alt,
  tag,
  title,
  excerpt,
  meta,
  badgeColor,
  badgeInk,
  seed = 11,
  className = '',
}: ArticleCardProps) {
  return (
    <Link
      to={to}
      className={`group block focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-4 ${className}`.trim()}
    >
      <DitherFrame seed={seed}>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E7EAE5]">
          <img
            src={image}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover sigil-art-ultrasharp transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
          />
          <span
            aria-hidden="true"
            style={{ backgroundColor: badgeColor, color: badgeInk }}
            className="absolute top-2.5 right-2.5 h-[20px] w-[20px] flex items-center justify-center"
          >
            <SigilMark className="h-[11px] w-[11px]" />
          </span>
        </div>
      </DitherFrame>

      <div className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.07em] text-[#6B706B]">
        {tag}
      </div>
      <h3 className="mt-1.5 text-[16px] font-normal leading-[1.35] tracking-[-0.015em] text-[#0A0A0A] group-hover:text-black/70 transition-colors">
        {title}
      </h3>
      {excerpt && (
        <p className="mt-2 text-[13.5px] leading-[1.52] text-[#4C514C] line-clamp-2">
          {excerpt}
        </p>
      )}
      {meta && (
        <div className="mt-2.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#838983]">
          {meta}
        </div>
      )}
    </Link>
  );
}
