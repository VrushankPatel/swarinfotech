import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ASIC_FLOW_CONFIG,
  assertValidAsicFlowConfig,
  type AsicAnimationStep,
  type AsicConnection,
  type AsicStageId,
  type DownstreamConnection,
  type DownstreamStageId,
} from '@/config/uiConfig';
import {
  collectContainerRects,
  driveSvgPathPulse,
  useDiagramAnimationActive,
} from '@/utils/flowDiagramHelpers';

assertValidAsicFlowConfig(ASIC_FLOW_CONFIG);

interface ComputedLifecyclePath {
  id: string;
  d: string;
  kind: AsicConnection['kind'] | 'primary';
  reverseD?: string;
  labelX?: number;
  labelY?: number;
  shortLabel?: string;
  reverseLabelX?: number;
  reverseLabelY?: number;
  reverseShortLabel?: string;
}

function measureEngineeringConnections(
  container: HTMLElement,
  connections: AsicConnection[],
): { width: number; height: number; paths: ComputedLifecyclePath[] } {
  const cRect = container.getBoundingClientRect();
  const rects = collectContainerRects<AsicStageId>(
    container,
    '[data-proc-stage]',
    'procStage',
  );
  const paths: ComputedLifecyclePath[] = [];
  let mobileFeedbackLane = 0;

  for (const conn of connections) {
    const from = rects.get(conn.from);
    const to = rects.get(conn.to);
    if (!from || !to) continue;

    const sameRowRight = Math.abs(from.cy - to.cy) < 28 && to.left > from.right;
    const sameRowLeft = Math.abs(from.cy - to.cy) < 28 && from.left > to.right;

    if (conn.route === 'bidirectional-h' && sameRowRight) {
      const midY = (from.cy + to.cy) / 2;
      const yTop = midY - 10;
      const yBot = midY + 12;
      const midX = (from.right + to.left) / 2;
      paths.push({
        id: conn.id,
        kind: 'bidirectional',
        d: `M ${from.right + 2} ${yTop} L ${to.left - 5} ${yTop}`,
        reverseD: `M ${to.left - 2} ${yBot} L ${from.right + 5} ${yBot}`,
        labelX: midX,
        labelY: yTop - 7,
        shortLabel: conn.label,
        reverseLabelX: midX,
        reverseLabelY: yBot + 13,
        reverseShortLabel: conn.reverseLabel,
      });
    } else if (conn.route === 'bidirectional-h') {
      // Compact mobile vertical layout
      const x1 = from.cx;
      const y1 = from.bottom + 2;
      const x2 = to.cx;
      const y2 = to.top - 5;
      const gutterX = Math.min(cRect.width - 8, Math.max(from.right, to.right) + 18);
      paths.push({
        id: conn.id,
        kind: 'bidirectional',
        d: `M ${x1} ${y1} L ${x2} ${y2}`,
        reverseD: `M ${to.right + 2} ${to.cy} C ${gutterX} ${to.cy}, ${gutterX} ${from.cy}, ${from.right + 5} ${from.cy}`,
        labelX: Math.min(cRect.width - 48, x1 + 48),
        labelY: (y1 + y2) / 2 + 3,
        shortLabel: 'Iterative ↔',
      });
    } else if (conn.route === 'feedback-left-rail') {
      if (Math.abs(from.left - to.left) < 40) {
        const offset = cRect.width < 520 ? 32 : 24;
        const gutterX = Math.max(6, Math.min(from.left, to.left) - offset);
        paths.push({
          id: conn.id,
          kind: 'feedback',
          d: `M ${from.left - 2} ${from.cy} C ${gutterX} ${from.cy}, ${gutterX} ${to.cy}, ${to.left - 5} ${to.cy}`,
        });
      } else {
        const railX = Math.min(cRect.width - 6, Math.max(from.right, to.right) + 18);
        paths.push({
          id: conn.id,
          kind: 'feedback',
          d: `M ${from.right + 2} ${from.cy} C ${railX} ${from.cy}, ${railX} ${to.cy}, ${to.right + 5} ${to.cy}`,
        });
      }
    } else if (conn.route === 'feedback-bottom' && sameRowLeft) {
      const yStart = from.cy + 14;
      const yEnd = to.cy + 14;
      const dipY = Math.max(yStart, yEnd) + 22;
      const midX = (from.left + to.right) / 2;
      paths.push({
        id: conn.id,
        kind: 'feedback',
        d: `M ${from.left - 2} ${yStart} Q ${midX} ${dipY} ${to.right + 5} ${yEnd}`,
      });
    } else if (conn.kind === 'feedback') {
      const laneOffset = mobileFeedbackLane * 8;
      mobileFeedbackLane = (mobileFeedbackLane + 1) % 3;
      const railX = Math.min(cRect.width - 6, Math.max(from.right, to.right) + 16 + laneOffset);
      paths.push({
        id: conn.id,
        kind: 'feedback',
        d: `M ${from.right + 2} ${from.cy} C ${railX} ${from.cy}, ${railX} ${to.cy}, ${to.right + 5} ${to.cy}`,
      });
    } else if (sameRowRight) {
      const midY = (from.cy + to.cy) / 2 - 6;
      paths.push({
        id: conn.id,
        kind: 'primary',
        d: `M ${from.right + 2} ${midY} L ${to.left - 5} ${midY}`,
      });
    } else {
      const verifRect = rects.get('verification');
      const blockedByMiddleCard =
        conn.id === 'rtl-to-synth' &&
        Boolean(verifRect && verifRect.top > from.bottom && verifRect.bottom < to.top);

      if (blockedByMiddleCard) {
        const bypassX = Math.max(14, Math.min(from.left, to.left) - 16);
        const y1 = from.cy + 12;
        const y2 = to.cy - 12;
        paths.push({
          id: conn.id,
          kind: 'primary',
          d: `M ${from.left - 2} ${y1} L ${bypassX} ${y1} L ${bypassX} ${y2} L ${to.left - 5} ${y2}`,
        });
      } else {
        const useRightClearance = cRect.width < 520 && conn.id === 'spec-to-rtl';
        const x1 = useRightClearance ? from.right - 26 : from.cx;
        const x2 = useRightClearance ? to.right - 26 : to.cx;
        const y1 = from.bottom + 2;
        const y2 = to.top - 5;
        const midY = y1 + (y2 - y1) * 0.5;
        const d =
          Math.abs(x1 - x2) < 4
            ? `M ${x1} ${y1} L ${x2} ${y2}`
            : `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
        paths.push({ id: conn.id, kind: 'primary', d });
      }
    }
  }

  return {
    width: Math.max(1, cRect.width),
    height: Math.max(1, cRect.height),
    paths,
  };
}

function measureDownstreamFlow(
  container: HTMLElement,
  connections: DownstreamConnection[],
): { width: number; height: number; paths: ComputedLifecyclePath[] } {
  const cRect = container.getBoundingClientRect();
  const rects = collectContainerRects<DownstreamStageId>(
    container,
    '[data-proc-ds]',
    'procDs',
  );
  const paths: ComputedLifecyclePath[] = [];

  for (const conn of connections) {
    const from = rects.get(conn.from);
    const to = rects.get(conn.to);
    if (!from || !to) continue;

    const sameRowRight = Math.abs(from.cy - to.cy) < 28 && to.left > from.right;

    if (sameRowRight) {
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
        Math.abs(x1 - x2) < 4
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

export function AsicLifecycleDiagram() {
  const figureRef = useRef<HTMLElement | null>(null);
  const engCanvasRef = useRef<HTMLDivElement | null>(null);
  const dsCanvasRef = useRef<HTMLDivElement | null>(null);

  const pathRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const handoffPathRef = useRef<SVGPathElement | null>(null);

  const engPulseRef = useRef<SVGGElement | null>(null);
  const dsPulseRef = useRef<SVGGElement | null>(null);
  const handoffPulseRef = useRef<SVGGElement | null>(null);

  const [engSvg, setEngSvg] = useState<{
    width: number;
    height: number;
    paths: ComputedLifecyclePath[];
  }>({ width: 1080, height: 520, paths: [] });

  const [dsSvg, setDsSvg] = useState<{
    width: number;
    height: number;
    paths: ComputedLifecyclePath[];
  }>({ width: 1080, height: 180, paths: [] });

  const [stepIndex, setStepIndex] = useState(0);
  const shouldAnimate = useDiagramAnimationActive(figureRef);

  const setPathRef = (key: string) => (el: SVGPathElement | null) => {
    if (el) pathRefs.current.set(key, el);
    else pathRefs.current.delete(key);
  };

  useLayoutEffect(() => {
    const updateMeasurements = () => {
      if (!figureRef.current || figureRef.current.offsetParent === null) return;
      if (engCanvasRef.current) {
        setEngSvg(
          measureEngineeringConnections(engCanvasRef.current, ASIC_FLOW_CONFIG.connections),
        );
      }
      if (dsCanvasRef.current) {
        setDsSvg(
          measureDownstreamFlow(dsCanvasRef.current, ASIC_FLOW_CONFIG.downstreamConnections),
        );
      }
    };

    updateMeasurements();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateMeasurements);
      return () => window.removeEventListener('resize', updateMeasurements);
    }

    const observer = new ResizeObserver(updateMeasurements);
    if (engCanvasRef.current) observer.observe(engCanvasRef.current);
    if (dsCanvasRef.current) observer.observe(dsCanvasRef.current);
    window.addEventListener('resize', updateMeasurements);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateMeasurements);
    };
  }, []);

  const sequence = ASIC_FLOW_CONFIG.animationSequence;
  const activeStep: AsicAnimationStep | null = shouldAnimate
    ? (sequence[stepIndex % sequence.length] ?? null)
    : null;

  useEffect(() => {
    if (!shouldAnimate || sequence.length === 0) return;

    const step = sequence[stepIndex % sequence.length];
    const timerId = window.setTimeout(() => {
      setStepIndex((prev) => (prev + 1) % sequence.length);
    }, step.durationMs);

    return () => window.clearTimeout(timerId);
  }, [shouldAnimate, stepIndex, sequence]);

  useEffect(() => {
    const clearAll = () => {
      [engPulseRef.current, dsPulseRef.current, handoffPulseRef.current].forEach((g) => {
        if (g) g.setAttribute('opacity', '0');
      });
    };

    if (!activeStep || (activeStep.type !== 'edge' && activeStep.type !== 'handoff')) {
      clearAll();
      return;
    }

    clearAll();

    if (activeStep.type === 'handoff') {
      return driveSvgPathPulse(
        handoffPathRef.current,
        handoffPulseRef.current,
        activeStep.durationMs,
      );
    }

    const refKey = `${activeStep.canvas}:${activeStep.connectionId}:${activeStep.direction}`;
    const pulseEl =
      activeStep.canvas === 'engineering' ? engPulseRef.current : dsPulseRef.current;

    return driveSvgPathPulse(
      pathRefs.current.get(refKey) ?? null,
      pulseEl,
      activeStep.durationMs,
    );
  }, [activeStep]);

  const activeNodeId = activeStep?.type === 'node' ? activeStep.nodeId : null;
  const activeEdgeKey =
    activeStep?.type === 'edge'
      ? `${activeStep.canvas}:${activeStep.connectionId}:${activeStep.direction}`
      : null;
  const activeEdgeKind = activeStep?.type === 'edge' ? activeStep.kind : 'primary';
  const isHandoffActive = activeStep?.type === 'handoff';

  const stagesById = new Map(ASIC_FLOW_CONFIG.stages.map((s) => [s.id, s]));
  const specStage = stagesById.get('spec')!;
  const rtlStage = stagesById.get('rtl')!;
  const verifStage = stagesById.get('verification')!;
  const synthStage = stagesById.get('synth-dft')!;
  const pdStage = stagesById.get('physical-design')!;
  const signoffStage = stagesById.get('signoff')!;

  const renderStageCard = (stage: typeof specStage, extraClass = '') => {
    const isActive = activeNodeId === stage.id;
    return (
      <div
        key={stage.id}
        data-proc-stage={stage.id}
        className={`lifecycle-node ${stage.group === 'signoff' ? 'lifecycle-node--signoff' : ''} ${
          isActive ? 'lifecycle-node--active' : ''
        } ${extraClass}`.trim()}
      >
        <div className="lifecycle-node-top">
          <div className="lifecycle-node-step-group">
            <span className="asic-node-indicator" aria-hidden="true" />
            <span className="lifecycle-node-step">{stage.step}</span>
          </div>
          {ASIC_FLOW_CONFIG.crossCutting.stages.includes(stage.id) && (
            <span className="asic-dft-pill" title="Includes Cross-Cutting DFT Activity">
              DFT
            </span>
          )}
        </div>
        <h3 className="lifecycle-node-title">{stage.title}</h3>
        <p className="lifecycle-node-sub">{stage.subtitle}</p>
        {stage.signoffChecklist && (
          <div className="lifecycle-signoff-gate">{stage.signoffChecklist}</div>
        )}
        {stage.handoffLabel && (
          <div className="lifecycle-handoff-tag">{stage.handoffLabel}</div>
        )}
      </div>
    );
  };

  return (
    <figure
      ref={figureRef}
      className={`lifecycle-diagram ${shouldAnimate ? 'asic-diagram--animated' : ''}`.trim()}
      aria-labelledby="lifecycle-diagram-title"
    >
      <figcaption className="lifecycle-header">
        <span id="lifecycle-diagram-title" className="lifecycle-title">
          {ASIC_FLOW_CONFIG.title}
        </span>
        <span className="lifecycle-scope">{ASIC_FLOW_CONFIG.eyebrow}</span>
      </figcaption>

      {/* Cross-Cutting Early DFT Rail */}
      <div className="lifecycle-dft-rail">
        <span className="asic-dft-rail-badge">Cross-Cutting</span>
        <div className="lifecycle-dft-copy">
          <strong>{ASIC_FLOW_CONFIG.crossCutting.label}:</strong>{' '}
          {ASIC_FLOW_CONFIG.crossCutting.subtitle}
        </div>
      </div>

      {/* Groups A, B, and C: Engineering Delivery */}
      <div ref={engCanvasRef} className="lifecycle-eng-canvas">
        <svg
          className="asic-svg-overlay"
          viewBox={`0 0 ${engSvg.width} ${engSvg.height}`}
          aria-hidden="true"
        >
          <defs>
            <marker
              id="lifecycle-arrow-primary"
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
              id="lifecycle-arrow-feedback"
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

          {engSvg.paths.map((p) => {
            const forwardKey = `engineering:${p.id}:forward`;
            const reverseKey = `engineering:${p.id}:reverse`;
            const isForwardActive = activeEdgeKey === forwardKey;
            const isReverseActive = activeEdgeKey === reverseKey;

            return (
              <Fragment key={p.id}>
                <path
                  ref={setPathRef(forwardKey)}
                  d={p.d}
                  className={`asic-edge ${
                    p.kind === 'feedback' ? 'asic-edge--feedback' : 'asic-edge--primary'
                  } ${
                    isForwardActive
                      ? p.kind === 'feedback'
                        ? 'asic-edge--active-feedback'
                        : 'asic-edge--active-primary'
                      : ''
                  }`.trim()}
                  markerEnd={
                    p.kind === 'feedback'
                      ? 'url(#lifecycle-arrow-feedback)'
                      : 'url(#lifecycle-arrow-primary)'
                  }
                />
                {p.reverseD && (
                  <path
                    ref={setPathRef(reverseKey)}
                    d={p.reverseD}
                    className={`asic-edge asic-edge--feedback ${
                      isReverseActive ? 'asic-edge--active-feedback' : ''
                    }`.trim()}
                    markerEnd="url(#lifecycle-arrow-feedback)"
                  />
                )}
                {p.shortLabel && p.labelX !== undefined && p.labelY !== undefined && (
                  <text x={p.labelX} y={p.labelY} textAnchor="middle" className="lifecycle-edge-label">
                    {p.shortLabel}
                  </text>
                )}
                {p.reverseShortLabel &&
                  p.reverseLabelX !== undefined &&
                  p.reverseLabelY !== undefined && (
                    <text
                      x={p.reverseLabelX}
                      y={p.reverseLabelY}
                      textAnchor="middle"
                      className="lifecycle-edge-label lifecycle-edge-label--feedback"
                    >
                      {p.reverseShortLabel}
                    </text>
                  )}
              </Fragment>
            );
          })}

          <g ref={engPulseRef} className="asic-pulse-group" opacity="0">
            {activeEdgeKind === 'feedback' ? (
              <>
                <circle r="5.5" className="asic-pulse-halo" />
                <circle r="3.8" className="asic-pulse-feedback-ring" />
                <circle r="1.5" className="asic-pulse-core" />
              </>
            ) : (
              <>
                <circle r="6" className="asic-pulse-halo" />
                <circle r="3" className="asic-pulse-core" />
              </>
            )}
          </g>
        </svg>

        <div className="lifecycle-groups">
          {/* Group A: Architecture */}
          <section className="lifecycle-group" aria-label={ASIC_FLOW_CONFIG.groups.architecture}>
            <div className="lifecycle-group-label">{ASIC_FLOW_CONFIG.groups.architecture}</div>
            <div className="lifecycle-group-arch">
              {renderStageCard(specStage)}
            </div>
          </section>

          {/* Group B: Design & Verification */}
          <section
            className="lifecycle-group"
            aria-label={ASIC_FLOW_CONFIG.groups.designVerification}
          >
            <div className="lifecycle-group-label">
              {ASIC_FLOW_CONFIG.groups.designVerification}
            </div>
            <div className="lifecycle-group-dv">
              {renderStageCard(rtlStage)}
              {renderStageCard(verifStage)}
            </div>
          </section>

          {/* Group C: Implementation & Signoff */}
          <section
            className="lifecycle-group lifecycle-group--impl"
            aria-label={ASIC_FLOW_CONFIG.groups.implementation}
          >
            <div className="lifecycle-group-label">{ASIC_FLOW_CONFIG.groups.implementation}</div>
            <div className="lifecycle-group-impl-grid">
              {renderStageCard(synthStage)}
              {renderStageCard(pdStage)}
              {renderStageCard(signoffStage)}
            </div>
          </section>
        </div>
      </div>

      {/* Handoff Bridge to Downstream Silicon Realization */}
      <div
        className={`lifecycle-handoff-bridge ${
          isHandoffActive ? 'asic-handoff-bridge--active' : ''
        }`.trim()}
        aria-hidden="true"
      >
        <svg viewBox="0 0 18 28" width="18" height="28" className="asic-handoff-svg">
          <path
            ref={handoffPathRef}
            d="M 9 1 L 9 22"
            className={`asic-edge asic-edge--primary ${
              isHandoffActive ? 'asic-edge--active-primary' : ''
            }`.trim()}
          />
          <path d="M 5 19 L 9 26 L 13 19 Z" className="asic-marker-primary" />
          <g ref={handoffPulseRef} className="asic-pulse-group" opacity="0">
            <circle r="5.5" className="asic-pulse-halo" />
            <circle r="2.8" className="asic-pulse-core" />
          </g>
        </svg>
        <span className="asic-handoff-bridge-label">GDSII / OASIS Foundry Handoff</span>
      </div>

      {/* Group D: Downstream Silicon Realization & Validation */}
      <section className="lifecycle-downstream" aria-label={ASIC_FLOW_CONFIG.groups.downstream}>
        <div className="lifecycle-ds-header">
          <span className="lifecycle-group-label">{ASIC_FLOW_CONFIG.downstreamTitle}</span>
          <span className="lifecycle-ds-sub">{ASIC_FLOW_CONFIG.downstreamSubtitle}</span>
        </div>

        <div ref={dsCanvasRef} className="lifecycle-ds-canvas">
          <svg
            className="asic-svg-overlay"
            viewBox={`0 0 ${dsSvg.width} ${dsSvg.height}`}
            aria-hidden="true"
          >
            <defs>
              <marker
                id="lifecycle-ds-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" className="asic-marker-primary" />
              </marker>
            </defs>

            {dsSvg.paths.map((p) => {
              const dsKey = `downstream:${p.id}:forward`;
              const isActive = activeEdgeKey === dsKey;
              return (
                <path
                  key={p.id}
                  ref={setPathRef(dsKey)}
                  d={p.d}
                  className={`asic-edge asic-edge--primary ${
                    isActive ? 'asic-edge--active-primary' : ''
                  }`.trim()}
                  markerEnd="url(#lifecycle-ds-arrow)"
                />
              );
            })}

            <g ref={dsPulseRef} className="asic-pulse-group" opacity="0">
              <circle r="5.5" className="asic-pulse-halo" />
              <circle r="2.8" className="asic-pulse-core" />
            </g>
          </svg>

          <div className="lifecycle-ds-grid">
            {ASIC_FLOW_CONFIG.downstreamStages.map((stage) => {
              const isActive = activeNodeId === stage.id;
              const isExternal = stage.ownership === 'external-partner';
              return (
                <div
                  key={stage.id}
                  data-proc-ds={stage.id}
                  className={`lifecycle-ds-node ${
                    isExternal ? 'lifecycle-ds-node--external' : 'lifecycle-ds-node--engineering'
                  } ${isActive ? 'lifecycle-ds-node--active' : ''}`.trim()}
                >
                  <div className="asic-ds-top">
                    <span className="asic-ds-indicator" aria-hidden="true" />
                    <span className="asic-ds-badge">{stage.ownershipBadge}</span>
                  </div>
                  <h4 className="lifecycle-ds-node-title">{stage.title}</h4>
                  <p className="lifecycle-ds-node-sub">{stage.subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Legend */}
      <div className="lifecycle-legend" aria-label="Diagram Legend">
        {ASIC_FLOW_CONFIG.legend.map((item) => (
          <div key={item.kind} className="asic-legend-item">
            <span
              className={`asic-legend-swatch asic-legend-swatch--${item.kind}`}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
