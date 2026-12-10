import type { CSSProperties } from 'react';
import { Link } from '@/router';

interface BrandLogoProps {
  name: string;
  className?: string;
  style?: CSSProperties;
}

export function BrandLogo({ name, className = '', style }: BrandLogoProps) {
  const [primary, ...rest] = name.trim().split(/\s+/);
  const secondary = rest.join(' ');

  return (
    <Link to="/" className={`logo ${className}`.trim()} style={style} aria-label={name}>
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path
            d="M11 3.5V6M16 3.5V6M21 3.5V6M11 26V28.5M16 26V28.5M21 26V28.5M3.5 11H6M3.5 16H6M3.5 21H6M26 11H28.5M26 16H28.5M26 21H28.5"
            stroke="var(--accent)"
            strokeOpacity="0.6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M8.5 6H23.5L26 8.5V23.5L23.5 26H8.5L6 23.5V8.5L8.5 6Z"
            fill="var(--bg-surface-1)"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 11.5H13.5L11.5 13.5V15L13 16H19L20.5 17V18.5L18.5 20.5H11.5"
            stroke="var(--text-primary)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20.5" cy="11.5" r="1.4" fill="var(--accent)" />
          <circle cx="11.5" cy="20.5" r="1.4" fill="var(--accent)" />
        </svg>
      </span>
      <span className="logo-wordmark">
        <span className="logo-primary">{primary}</span>
        {secondary && <span className="logo-secondary">{secondary}</span>}
      </span>
    </Link>
  );
}
