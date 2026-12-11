import { useEffect, useState, type RefObject } from 'react';

export interface BoxRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function collectContainerRects<T extends string>(
  container: HTMLElement,
  attrSelector: string,
  datasetKey: string,
): Map<T, BoxRect> {
  const cRect = container.getBoundingClientRect();
  const rects = new Map<T, BoxRect>();

  container.querySelectorAll<HTMLElement>(attrSelector).forEach((el) => {
    const id = el.dataset[datasetKey] as T | undefined;
    if (!id) return;
    const r = el.getBoundingClientRect();
    const left = r.left - cRect.left;
    const top = r.top - cRect.top;
    rects.set(id, {
      left,
      top,
      right: left + r.width,
      bottom: top + r.height,
      width: r.width,
      height: r.height,
      cx: left + r.width / 2,
      cy: top + r.height / 2,
    });
  });

  return rects;
}

/**
 * Pause diagram animations automatically under prefers-reduced-motion,
 * background tabs, or when the element is scrolled outside the viewport.
 */
export function useDiagramAnimationActive(ref: RefObject<HTMLElement | null>): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isInViewport, setIsInViewport] = useState<boolean>(true);
  const [isTabVisible, setIsTabVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const handleMotionChange = () => {
      if (motionQuery) setPrefersReducedMotion(motionQuery.matches);
    };
    handleMotionChange();
    motionQuery?.addEventListener('change', handleMotionChange);

    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibility);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && ref.current) {
      io = new IntersectionObserver(
        ([entry]) => {
          setIsInViewport(entry.isIntersecting);
        },
        { threshold: 0.08 },
      );
      io.observe(ref.current);
    }

    return () => {
      motionQuery?.removeEventListener('change', handleMotionChange);
      document.removeEventListener('visibilitychange', handleVisibility);
      io?.disconnect();
    };
  }, [ref]);

  return !prefersReducedMotion && isInViewport && isTabVisible;
}

/**
 * Drive a single smooth luminous dot along an SVG path via requestAnimationFrame.
 */
export function driveSvgPathPulse(
  pathEl: SVGPathElement | null,
  pulseEl: SVGGElement | null,
  durationMs: number,
): () => void {
  if (!pathEl || !pulseEl) {
    if (pulseEl) pulseEl.setAttribute('opacity', '0');
    return () => {};
  }

  const totalLen = pathEl.getTotalLength();
  if (totalLen <= 0) {
    pulseEl.setAttribute('opacity', '0');
    return () => {};
  }

  let rafId = 0;
  const startTime = performance.now();
  const duration = Math.max(120, durationMs);

  const tick = (now: number) => {
    const raw = Math.min(1, Math.max(0, (now - startTime) / duration));
    const eased = easeInOutCubic(raw);
    const point = pathEl.getPointAtLength(eased * totalLen);
    const envelope = Math.sin(Math.PI * Math.min(1, Math.max(0.04, raw)));
    const opacity = Math.min(1, Math.max(0, envelope * 1.35));

    pulseEl.setAttribute('transform', `translate(${point.x}, ${point.y})`);
    pulseEl.setAttribute('opacity', opacity.toFixed(3));

    if (raw < 1) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      pulseEl.setAttribute('opacity', '0');
    }
  };

  rafId = window.requestAnimationFrame(tick);

  return () => {
    window.cancelAnimationFrame(rafId);
    pulseEl.setAttribute('opacity', '0');
  };
}
