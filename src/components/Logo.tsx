import type { CSSProperties } from 'react';
import mark from '../assets/plainforge-mark.png';

interface LogoProps {
  className?: string;
  /** Accessible name. Omit when the logo sits next to the visible name. */
  label?: string;
}

/**
 * The flame mark, drawn as a mask so it always takes the current text color
 * (dark on light backgrounds, light on dark backgrounds).
 */
function Logo({ className, label }: LogoProps) {
  return (
    <span
      className={`logo-mark${className ? ` ${className}` : ''}`}
      style={{ '--mark': `url("${mark}")` } as CSSProperties}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

export default Logo;
