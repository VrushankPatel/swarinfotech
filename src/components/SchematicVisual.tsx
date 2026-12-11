import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  HERO_FLOW_CONFIG,
  assertValidHeroFlowConfig,
  type HeroAnimationStep,
  type HeroConnection,
  type HeroStageId,
} from '@/config/uiConfig';
import {
  collectContainerRects,
  driveSvgPathPulse,
  useDiagramAnimationActive,
} from '@/utils/flowDiagramHelpers';

assertValidHeroFlowConfig(HERO_FLOW_CONFIG);

interface ComputedHeroPath {
  id: string;
  d: string;
  kind: HeroConnection['kind'];
  reverseD?: string;
  labelX?: number;
  labelY?: number;
  shortLabel?: string;
}

function measureHeroConnections(
  container: HTMLElement,
  connections: HeroConnection[],
): { width: number; height: number; paths: ComputedHeroPath[] } {
  const cRect = container.getBoundingClientRect();
  const rects = collectContainerRects<HeroStageId>(
    container,
    '[data-hero-stage]',
    'heroStage',
  );
  const paths: ComputedHeroPath[] = [];

  for (const conn of connections) {
    const from = rects.get(conn.from);
    const to = rects.get(conn.to);
    if (!from || !to) continue;

    const isHorizontal = Math.abs(from.cy - to.cy) < 18 && to.left > from.right;

    if (conn.route === 'bidirectional-h' && isHorizontal) {
      const midY = (from.cy + to.cy) / 2;
      const yTop = midY - 6;
      const yBot = midY + 8;
      paths.push({
        id: conn.id,
        kind: 'bidirectional',
        d: `M ${from.right + 2} ${yTop} L ${to.left - 5} ${yTop}`,
        reverseD: `M ${to.left - 2} ${yBot} L ${from.right + 5} ${yBot}`,
        labelX: (from.right + to.left) / 2,
        labelY: yTop - 7,
        shortLabel: conn.shortLabel,
      });
    } else if (conn.route === 'bidirectional-h') {
      // Mobile compact vertical stack: downward primary + subtle right-gutter loop
      const x1 = from.cx;
      const y1 = from.bottom + 2;
      const x2 = to.cx;
      const y2 = to.top - 5;
      const gutterX = Math.min(cRect.width - 8, Math.max(from.right, to.right) + 22);
      paths.push({
        id: conn.id,
        kind: 'bidirectional',
        d: `M ${x1} ${y1} L ${x2} ${y2}`,
        reverseD: `M ${to.right + 2} ${to.cy} C ${gutterX} ${to.cy}, ${gutterX} ${from.cy}, ${from.right + 5} ${from.cy}`,
        labelX: x1 + 42,
        labelY: (y1 + y2) / 2 + 3,
        shortLabel: conn.shortLabel,
      });
    } else if (isHorizontal) {
      const midY = (from.cy + to.cy) / 2;
      paths.push({
        id: conn.id,
        kind: 'primary',
        d: `M ${from.right + 2} ${midY} L ${to.left - 5} ${midY}`,
      });
    } else {
      const x1 = from.cx;
      const y1 = from.bottom + 2;
      const x2 = to.cx;
      const y2 = to.top - 5;
      const midY = (y1 + y2) / 2;
      const d =
        Math.abs(x1 - x2) < 2
          ? `M ${x1} ${y1} L ${x2} ${y2}`
          : `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
      paths.push({ id: conn.id, kind: 'primary', d });
    }
  }

  return {
    width: Math.max(1, cRect.width),
    height: Math.max(1, cRect.height),
    paths,
  };
}

export function SchematicVisual() {
  const figureRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const pathRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const pulseRef = useRef<SVGGElement | null>(null);

  const [svgData, setSvgData] = useState<{
    width: number;
    height: number;
    paths: ComputedHeroPath[];
  }>({ width: 520, height: 380, paths: [] });

  const [stepIndex, setStepIndex] = useState(0);
  const shouldAnimate = useDiagramAnimationActive(figureRef);

  const setPathRef = (key: string) => (el: SVGPathElement | null) => {
    if (el) pathRefs.current.set(key, el);
    else pathRefs.current.delete(key);
  };

  useLayoutEffect(() => {
    const updateMeasurements = () => {
      if (!canvasRef.current || canvasRef.current.offsetParent === null) return;
      setSvgData(measureHeroConnections(canvasRef.current, HERO_FLOW_CONFIG.connections));
    };

    updateMeasurements();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateMeasurements);
      return () => window.removeEventListener('resize', updateMeasurements);
    }

    const observer = new ResizeObserver(updateMeasurements);
    if (canvasRef.current) observer.observe(canvasRef.current);
    window.addEventListener('resize', updateMeasurements);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateMeasurements);
    };
  }, []);

  const sequence = HERO_FLOW_CONFIG.animationSequence;
  const activeStep: HeroAnimationStep | null = shouldAnimate
    ? (sequence[stepIndex % sequence.length] ?? null)
    : null;

  useEffect(() => {
    if (!shouldAnimate || sequence.length === 0) return;

    const current = sequence[stepIndex % sequence.length];
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => (prev + 1) % sequence.length);
    }, current.durationMs);

    return () => window.clearTimeout(timer);
  }, [shouldAnimate, stepIndex, sequence]);

  useEffect(() => {
    if (!activeStep || activeStep.type !== 'edge') {
      if (pulseRef.current) pulseRef.current.setAttribute('opacity', '0');
      return;
    }

    const key = `${activeStep.connectionId}:${activeStep.direction}`;
    return driveSvgPathPulse(
      pathRefs.current.get(key) ?? null,
      pulseRef.current,
      activeStep.durationMs,
    );
  }, [activeStep]);

  const activeNodeId = activeStep?.type === 'node' ? activeStep.nodeId : null;
  const activeEdgeKey =
    activeStep?.type === 'edge' ? `${activeStep.connectionId}:${activeStep.direction}` : null;
  const activeEdgeKind = activeStep?.type === 'edge' ? activeStep.kind : 'primary';

  const stagePlacement: Record<HeroStageId, string> = {
    spec: 'hero-flow-r1',
    rtl: 'hero-flow-r2c1',
    verification: 'hero-flow-r2c2',
    'synth-dft': 'hero-flow-r3c1',
    'physical-design': 'hero-flow-r3c2',
    'tape-out': 'hero-flow-r4',
  };

  return (
    <figure
      ref={figureRef}
      className="hero-flow-card"
      aria-labelledby="hero-flow-title"
    >
      <figcaption className="hero-flow-header">
        <span id="hero-flow-title" className="hero-flow-title">
          {HERO_FLOW_CONFIG.title}
        </span>
        <span className="hero-flow-sub">{HERO_FLOW_CONFIG.subtitle}</span>
      </figcaption>

      <div ref={canvasRef} className="hero-flow-canvas">
        <svg
          className="asic-svg-overlay"
          viewBox={`0 0 ${svgData.width} ${svgData.height}`}
          aria-hidden="true"
        >
          <defs>
            <marker
              id="hero-arrow-primary"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" className="asic-marker-primary" />
            </marker>
            <marker
              id="hero-arrow-feedback"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" className="asic-marker-feedback" />
            </marker>
          </defs>

          {svgData.paths.map((p) => {
            const forwardKey = `${p.id}:forward`;
            const reverseKey = `${p.id}:reverse`;
            const isForwardActive = activeEdgeKey === forwardKey;
            const isReverseActive = activeEdgeKey === reverseKey;

            return (
              <Fragment key={p.id}>
                <path
                  ref={setPathRef(forwardKey)}
                  d={p.d}
                  className={`asic-edge asic-edge--primary ${
                    isForwardActive ? 'asic-edge--active-primary' : ''
                  }`.trim()}
                  markerEnd="url(#hero-arrow-primary)"
                />
                {p.reverseD && (
                  <path
                    ref={setPathRef(reverseKey)}
                    d={p.reverseD}
                    className={`asic-edge asic-edge--feedback ${
                      isReverseActive ? 'asic-edge--active-feedback' : ''
                    }`.trim()}
                    markerEnd="url(#hero-arrow-feedback)"
                  />
                )}
                {p.shortLabel && p.labelX !== undefined && p.labelY !== undefined && (
                  <text x={p.labelX} y={p.labelY} textAnchor="middle" className="asic-edge-label">
                    {p.shortLabel}
                  </text>
                )}
              </Fragment>
            );
          })}

          <g ref={pulseRef} className="asic-pulse-group" opacity="0">
            {activeEdgeKind === 'feedback' ? (
              <>
                <circle r="5" className="asic-pulse-halo" />
                <circle r="3.4" className="asic-pulse-feedback-ring" />
                <circle r="1.4" className="asic-pulse-core" />
              </>
            ) : (
              <>
                <circle r="5.5" className="asic-pulse-halo" />
                <circle r="2.8" className="asic-pulse-core" />
              </>
            )}
          </g>
        </svg>

        <div className="hero-flow-grid">
          {HERO_FLOW_CONFIG.stages.map((stage) => {
            const isActive = activeNodeId === stage.id;
            const isTapeout = stage.id === 'tape-out';
            return (
              <div
                key={stage.id}
                data-hero-stage={stage.id}
                className={`hero-milestone ${stagePlacement[stage.id]} ${
                  isTapeout ? 'hero-milestone--tapeout' : ''
                } ${isActive ? 'hero-milestone--active' : ''}`.trim()}
              >
                <div className="hero-milestone-top">
                  <span className="asic-node-indicator" aria-hidden="true" />
                  <span className="asic-node-step">{stage.step}</span>
                </div>
                <div className="hero-milestone-title">{stage.title}</div>
                <div className="hero-milestone-tag">{stage.tag}</div>
              </div>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
