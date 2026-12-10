import type { CSSProperties, ReactNode } from 'react';
import { useReveal } from '@/hooks/useReveal';

interface RevealProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Reveal({ children, className = '', style }: RevealProps) {
  const { ref, isVisible } = useReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`reveal ${isVisible ? 'reveal--visible' : 'reveal--hidden'} ${className}`.trim()}
      style={style}
    >
      {children}
    </div>
  );
}
