import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from '../lib/LinkProvider';
import { ExternalArrow, RightTriangle } from './GeometricArrow';

export type ButtonVariant = 'primary' | 'secondary' | 'inverted' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
  external?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

export interface ButtonActionProps
  extends ButtonBaseProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> {
  to?: undefined;
  href?: undefined;
}

export interface ButtonLinkProps extends ButtonBaseProps {
  to: string;
  href?: undefined;
  download?: string;
  ariaLabel?: string;
  onClick?: () => void;
}

export interface ButtonAnchorProps extends ButtonBaseProps {
  href: string;
  to?: undefined;
  download?: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  onClick?: () => void;
}

export type ButtonProps = ButtonActionProps | ButtonLinkProps | ButtonAnchorProps;

const SIZE_CLASSES: Record<ButtonSize, { height: string; face: string }> = {
  sm: { height: 'h-[36px]', face: 'px-3.5 gap-2.5 text-[12.5px]' },
  md: { height: 'h-[44px]', face: 'px-4 gap-3 text-[13.5px]' },
  lg: { height: 'h-[50px]', face: 'px-5 gap-4 text-[14.5px]' },
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'sigil-btn sigil-btn-primary',
  secondary: 'sigil-btn sigil-btn-secondary',
  inverted: 'sigil-btn sigil-btn-inverted',
  ghost:
    'inline-flex items-center justify-center gap-2 text-[#181A1B] hover:text-black transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2',
};

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    arrow = false,
    external = false,
    fullWidth = false,
    className = '',
    children,
  } = props;

  const sizeCfg = SIZE_CLASSES[size];
  const widthCls = fullWidth ? 'w-full' : '';

  const content =
    variant === 'ghost' ? (
      <>
        <span>{children}</span>
        {arrow && (external ? <ExternalArrow /> : <RightTriangle />)}
      </>
    ) : (
      <span
        className={`sigil-btn-face font-medium whitespace-nowrap ${sizeCfg.face} ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        <span>{children}</span>
        {arrow && (external ? <ExternalArrow /> : <RightTriangle />)}
      </span>
    );

  const rootCls =
    variant === 'ghost'
      ? `${VARIANT_CLASSES.ghost} ${sizeCfg.height} ${size === 'sm' ? 'text-[12.5px] px-2' : size === 'lg' ? 'text-[14.5px] px-3' : 'text-[13.5px] px-2.5'} ${widthCls} ${className}`.trim()
      : `${VARIANT_CLASSES[variant]} ${sizeCfg.height} ${widthCls} ${className}`.trim();

  if ('to' in props && props.to !== undefined) {
    return (
      <Link
        to={props.to}
        download={props.download}
        aria-label={props.ariaLabel}
        onClick={props.onClick}
        className={rootCls}
      >
        {content}
      </Link>
    );
  }

  if ('href' in props && props.href !== undefined) {
    const isExt = external || props.target === '_blank';
    return (
      <a
        href={props.href}
        download={props.download}
        target={props.target ?? (external ? '_blank' : undefined)}
        rel={isExt ? (props.rel ?? 'noopener noreferrer') : props.rel}
        aria-label={props.ariaLabel}
        onClick={props.onClick}
        className={rootCls}
      >
        {content}
      </a>
    );
  }

  const {
    variant: _v,
    size: _s,
    arrow: _a,
    external: _e,
    fullWidth: _fw,
    className: _c,
    children: _ch,
    type = 'button',
    ...btnRest
  } = props;

  return (
    <button type={type} className={rootCls} {...btnRest}>
      {content}
    </button>
  );
}
