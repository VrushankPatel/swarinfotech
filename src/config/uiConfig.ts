export type HeroStageId =
  | 'spec'
  | 'rtl'
  | 'verification'
  | 'synth-dft'
  | 'physical-design'
  | 'tape-out';

export interface HeroStageNode {
  id: HeroStageId;
  step: string;
  title: string;
  tag: string;
}

export interface HeroConnection {
  id: string;
  from: HeroStageId;
  to: HeroStageId;
  kind: 'primary' | 'bidirectional';
  route: 'down' | 'right' | 'down-left' | 'bidirectional-h';
  shortLabel?: string;
}

export type HeroAnimationStep =
  | { type: 'node'; nodeId: HeroStageId; durationMs: number }
  | {
      type: 'edge';
      connectionId: string;
      direction: 'forward' | 'reverse';
      kind: 'primary' | 'feedback';
      durationMs: number;
    }
  | { type: 'pause'; durationMs: number };

export interface HeroFlowConfig {
  title: string;
  subtitle: string;
  stages: HeroStageNode[];
  connections: HeroConnection[];
  animationSequence: HeroAnimationStep[];
}

export const HERO_FLOW_CONFIG: HeroFlowConfig = {
  title: 'ASIC Engineering Flow',
  subtitle: 'Spec to GDSII Signoff',
  stages: [
    { id: 'spec', step: '01', title: 'Specification & Architecture', tag: 'Spec & Microarch' },
    { id: 'rtl', step: '02', title: 'RTL Design', tag: 'SystemVerilog · Lint' },
    { id: 'verification', step: '03', title: 'Verification', tag: 'UVM & Coverage' },
    { id: 'synth-dft', step: '04', title: 'Synthesis & DFT', tag: 'Netlist & Scan' },
    { id: 'physical-design', step: '05', title: 'Physical Design', tag: 'P&R · CTS · STA' },
    { id: 'tape-out', step: '06', title: 'Tape-Out', tag: 'GDSII / OASIS' },
  ],
  connections: [
    { id: 'hero-spec-rtl', from: 'spec', to: 'rtl', kind: 'primary', route: 'down' },
    {
      id: 'hero-rtl-verif',
      from: 'rtl',
      to: 'verification',
      kind: 'bidirectional',
      route: 'bidirectional-h',
      shortLabel: 'Iterative loop',
    },
    { id: 'hero-rtl-synth', from: 'rtl', to: 'synth-dft', kind: 'primary', route: 'down' },
    {
      id: 'hero-synth-pd',
      from: 'synth-dft',
      to: 'physical-design',
      kind: 'primary',
      route: 'right',
    },
    { id: 'hero-pd-tapeout', from: 'physical-design', to: 'tape-out', kind: 'primary', route: 'down' },
  ],
  animationSequence: [
    { type: 'node', nodeId: 'spec', durationMs: 420 },
    {
      type: 'edge',
      connectionId: 'hero-spec-rtl',
      direction: 'forward',
      kind: 'primary',
      durationMs: 600,
    },
    { type: 'node', nodeId: 'rtl', durationMs: 360 },
    {
      type: 'edge',
      connectionId: 'hero-rtl-verif',
      direction: 'forward',
      kind: 'primary',
      durationMs: 560,
    },
    { type: 'node', nodeId: 'verification', durationMs: 360 },
    {
      type: 'edge',
      connectionId: 'hero-rtl-verif',
      direction: 'reverse',
      kind: 'feedback',
      durationMs: 600,
    },
    { type: 'node', nodeId: 'rtl', durationMs: 300 },
    {
      type: 'edge',
      connectionId: 'hero-rtl-synth',
      direction: 'forward',
      kind: 'primary',
      durationMs: 580,
    },
    { type: 'node', nodeId: 'synth-dft', durationMs: 360 },
    {
      type: 'edge',
      connectionId: 'hero-synth-pd',
      direction: 'forward',
      kind: 'primary',
      durationMs: 580,
    },
    { type: 'node', nodeId: 'physical-design', durationMs: 380 },
    {
      type: 'edge',
      connectionId: 'hero-pd-tapeout',
      direction: 'forward',
      kind: 'primary',
      durationMs: 600,
    },
    { type: 'node', nodeId: 'tape-out', durationMs: 620 },
    { type: 'pause', durationMs: 1400 },
  ],
};

export type AsicStageId =
  | 'spec'
  | 'rtl'
  | 'verification'
  | 'synth-dft'
  | 'physical-design'
  | 'signoff';

export type DownstreamStageId =
  | 'foundry-fab'
  | 'wafer-probe'
  | 'packaging'
  | 'final-test'
  | 'post-si-qual';

export type AsicAnyNodeId = AsicStageId | DownstreamStageId;

export type AsicConnectionKind = 'primary' | 'feedback' | 'bidirectional';

export type DownstreamOwnership = 'external-partner' | 'engineering-customer';

export interface AsicStageNode {
  id: AsicStageId;
  step: string;
  title: string;
  subtitle: string;
  group: 'architecture' | 'design-verification' | 'implementation' | 'signoff';
  signoffChecklist?: string;
  handoffLabel?: string;
}

export interface AsicConnection {
  id: string;
  from: AsicStageId;
  to: AsicStageId;
  kind: AsicConnectionKind;
  route:
    | 'right'
    | 'down'
    | 'down-left'
    | 'bidirectional-h'
    | 'feedback-left-rail'
    | 'feedback-bottom';
  label: string;
  reverseLabel?: string;
  ariaLabel: string;
}

export interface DownstreamStage {
  id: DownstreamStageId;
  title: string;
  subtitle: string;
  ownership: DownstreamOwnership;
  ownershipBadge: string;
}

export interface DownstreamConnection {
  id: string;
  from: DownstreamStageId;
  to: DownstreamStageId;
  ariaLabel: string;
}

export interface CrossCuttingActivity {
  label: string;
  subtitle: string;
  stages: AsicStageId[];
}

export interface DiagramLegendItem {
  kind: 'primary' | 'feedback' | 'cross-cutting' | 'external' | 'engineering';
  label: string;
}

export type AsicAnimationStep =
  | {
      type: 'node';
      nodeId: AsicAnyNodeId;
      durationMs: number;
    }
  | {
      type: 'edge';
      canvas: 'engineering' | 'downstream';
      connectionId: string;
      direction: 'forward' | 'reverse';
      kind: 'primary' | 'feedback';
      durationMs: number;
    }
  | {
      type: 'handoff';
      durationMs: number;
    }
  | {
      type: 'pause';
      durationMs: number;
    };

export interface AsicFlowDiagramConfig {
  title: string;
  eyebrow: string;
  groups: {
    architecture: string;
    designVerification: string;
    implementation: string;
    downstream: string;
  };
  downstreamTitle: string;
  downstreamSubtitle: string;
  stages: AsicStageNode[];
  connections: AsicConnection[];
  crossCutting: CrossCuttingActivity;
  downstreamStages: DownstreamStage[];
  downstreamConnections: DownstreamConnection[];
  animationSequence: AsicAnimationStep[];
  legend: DiagramLegendItem[];
}

export const ASIC_FLOW_CONFIG: AsicFlowDiagramConfig = {
  title: 'ASIC RTL-to-Silicon Engineering Lifecycle',
  eyebrow: 'Stage-Gated Design Delivery & External Realization',
  groups: {
    architecture: 'A · Architecture',
    designVerification: 'B · Design & Verification',
    implementation: 'C · Implementation & Signoff',
    downstream: 'D · Silicon Realization & Validation',
  },
  downstreamTitle: 'D · Silicon Realization & Validation',
  downstreamSubtitle:
    'Distinguishing external Foundry / OSAT / Test manufacturing partners from Engineering Delivery and Customer Product Engineering',
  stages: [
    {
      id: 'spec',
      step: '01',
      title: 'Specification & Architecture',
      subtitle: 'Requirements definition, SoC microarchitecture, IP selection & PPA constraint planning',
      group: 'architecture',
    },
    {
      id: 'rtl',
      step: '02',
      title: 'RTL Design',
      subtitle: 'SystemVerilog/VHDL microarchitectural implementation, lint & CDC/RDC closure',
      group: 'design-verification',
    },
    {
      id: 'verification',
      step: '03',
      title: 'Functional Verification',
      subtitle: 'UVM testbench simulation, SVA assertions, formal proofs & functional coverage closure',
      group: 'design-verification',
    },
    {
      id: 'synth-dft',
      step: '04',
      title: 'Synthesis & DFT',
      subtitle: 'Logic synthesis, scan compression insertion, MBIST integration & ATPG prep',
      group: 'implementation',
    },
    {
      id: 'physical-design',
      step: '05',
      title: 'Physical Design',
      subtitle: 'Floorplanning, placement, clock tree synthesis (CTS), routing & physical optimization',
      group: 'implementation',
    },
    {
      id: 'signoff',
      step: '06',
      title: 'Signoff & Tape-Out',
      subtitle: 'MCMM STA, parasitic extraction, EM/IR drop, DRC/LVS & LEC closure prior to release',
      group: 'signoff',
      signoffChecklist: 'Signoff Gate: STA · EM/IR · DRC/LVS · LEC',
      handoffLabel: 'GDSII / OASIS Release',
    },
  ],
  connections: [
    {
      id: 'spec-to-rtl',
      from: 'spec',
      to: 'rtl',
      kind: 'primary',
      route: 'down-left',
      label: 'Architecture & constraints',
      ariaLabel: 'Specification and Architecture flows to RTL Design',
    },
    {
      id: 'rtl-verif-loop',
      from: 'rtl',
      to: 'verification',
      kind: 'bidirectional',
      route: 'bidirectional-h',
      label: 'RTL drops',
      reverseLabel: 'Bug & coverage loop',
      ariaLabel: 'Bidirectional iterative workflow between RTL Design and Functional Verification',
    },
    {
      id: 'rtl-to-synth',
      from: 'rtl',
      to: 'synth-dft',
      kind: 'primary',
      route: 'down',
      label: 'Verified RTL & SDC',
      ariaLabel: 'RTL Design flows into Synthesis and DFT',
    },
    {
      id: 'synth-to-rtl-feedback',
      from: 'synth-dft',
      to: 'rtl',
      kind: 'feedback',
      route: 'feedback-left-rail',
      label: 'Synthesis feedback',
      ariaLabel: 'Synthesis timing and area findings feed back to RTL Design',
    },
    {
      id: 'synth-to-pd',
      from: 'synth-dft',
      to: 'physical-design',
      kind: 'primary',
      route: 'right',
      label: 'Gate netlist & scan',
      ariaLabel: 'Synthesis and DFT flows to Physical Design',
    },
    {
      id: 'pd-to-synth-feedback',
      from: 'physical-design',
      to: 'synth-dft',
      kind: 'feedback',
      route: 'feedback-bottom',
      label: 'P&R findings',
      ariaLabel: 'Physical Design timing and congestion findings feed back to Synthesis and DFT',
    },
    {
      id: 'pd-to-signoff',
      from: 'physical-design',
      to: 'signoff',
      kind: 'primary',
      route: 'right',
      label: 'Routed database',
      ariaLabel: 'Physical Design flows to Signoff and Tape-Out',
    },
    {
      id: 'signoff-to-pd-feedback',
      from: 'signoff',
      to: 'physical-design',
      kind: 'feedback',
      route: 'feedback-bottom',
      label: 'Signoff ECOs',
      ariaLabel: 'Signoff violations return to Physical Design for ECO closure',
    },
  ],
  crossCutting: {
    label: 'Cross-Cutting DFT Planning',
    subtitle: 'Testability architecture integrated from Specification through Synthesis and Physical Design',
    stages: ['spec', 'synth-dft', 'physical-design'],
  },
  downstreamStages: [
    {
      id: 'foundry-fab',
      title: 'Foundry Fabrication',
      subtitle: 'Mask making & wafer fabrication at external foundry',
      ownership: 'external-partner',
      ownershipBadge: 'External Foundry',
    },
    {
      id: 'wafer-probe',
      title: 'Wafer Probe / Sort',
      subtitle: 'Die-level wafer probing (CP) & known-good-die sort',
      ownership: 'external-partner',
      ownershipBadge: 'External Test Partner',
    },
    {
      id: 'packaging',
      title: 'Assembly & Packaging',
      subtitle: 'Die attach, interconnect & package assembly',
      ownership: 'external-partner',
      ownershipBadge: 'External OSAT Partner',
    },
    {
      id: 'final-test',
      title: 'Final Production Test',
      subtitle: 'Packaged ATE testing, scan patterns & speed binning',
      ownership: 'external-partner',
      ownershipBadge: 'External Test Partner',
    },
    {
      id: 'post-si-qual',
      title: 'Post-Silicon Validation & Product Qualification',
      subtitle:
        'Silicon bring-up, functional validation, PVT characterization, silicon debug, reliability qualification & production yield ramp support',
      ownership: 'engineering-customer',
      ownershipBadge: 'Engineering & Customer Product Eng.',
    },
  ],
  downstreamConnections: [
    {
      id: 'foundry-to-probe',
      from: 'foundry-fab',
      to: 'wafer-probe',
      ariaLabel: 'Foundry Fabrication proceeds to Wafer Probe and Sort',
    },
    {
      id: 'probe-to-pkg',
      from: 'wafer-probe',
      to: 'packaging',
      ariaLabel: 'Wafer Probe and Sort proceeds to Assembly and Packaging',
    },
    {
      id: 'pkg-to-final-test',
      from: 'packaging',
      to: 'final-test',
      ariaLabel: 'Assembly and Packaging proceeds to Final Production Test',
    },
    {
      id: 'final-test-to-post-si',
      from: 'final-test',
      to: 'post-si-qual',
      ariaLabel:
        'Final Production Test hands off to Post-Silicon Validation and Product Qualification',
    },
  ],
  animationSequence: [
    { type: 'node', nodeId: 'spec', durationMs: 420 },
    {
      type: 'edge',
      canvas: 'engineering',
      connectionId: 'spec-to-rtl',
      direction: 'forward',
      kind: 'primary',
      durationMs: 620,
    },
    { type: 'node', nodeId: 'rtl', durationMs: 360 },
    {
      type: 'edge',
      canvas: 'engineering',
      connectionId: 'rtl-verif-loop',
      direction: 'forward',
      kind: 'primary',
      durationMs: 600,
    },
    { type: 'node', nodeId: 'verification', durationMs: 380 },
    {
      type: 'edge',
      canvas: 'engineering',
      connectionId: 'rtl-verif-loop',
      direction: 'reverse',
      kind: 'feedback',
      durationMs: 640,
    },
    { type: 'node', nodeId: 'rtl', durationMs: 320 },
    {
      type: 'edge',
      canvas: 'engineering',
      connectionId: 'rtl-to-synth',
      direction: 'forward',
      kind: 'primary',
      durationMs: 620,
    },
    { type: 'node', nodeId: 'synth-dft', durationMs: 400 },
    {
      type: 'edge',
      canvas: 'engineering',
      connectionId: 'synth-to-pd',
      direction: 'forward',
      kind: 'primary',
      durationMs: 620,
    },
    { type: 'node', nodeId: 'physical-design', durationMs: 380 },
    {
      type: 'edge',
      canvas: 'engineering',
      connectionId: 'pd-to-synth-feedback',
      direction: 'forward',
      kind: 'feedback',
      durationMs: 660,
    },
    {
      type: 'edge',
      canvas: 'engineering',
      connectionId: 'pd-to-signoff',
      direction: 'forward',
      kind: 'primary',
      durationMs: 600,
    },
    { type: 'node', nodeId: 'signoff', durationMs: 420 },
    {
      type: 'edge',
      canvas: 'engineering',
      connectionId: 'signoff-to-pd-feedback',
      direction: 'forward',
      kind: 'feedback',
      durationMs: 660,
    },
    { type: 'node', nodeId: 'signoff', durationMs: 340 },
    { type: 'pause', durationMs: 450 },
    { type: 'handoff', durationMs: 720 },
    { type: 'node', nodeId: 'foundry-fab', durationMs: 380 },
    {
      type: 'edge',
      canvas: 'downstream',
      connectionId: 'foundry-to-probe',
      direction: 'forward',
      kind: 'primary',
      durationMs: 560,
    },
    { type: 'node', nodeId: 'wafer-probe', durationMs: 380 },
    {
      type: 'edge',
      canvas: 'downstream',
      connectionId: 'probe-to-pkg',
      direction: 'forward',
      kind: 'primary',
      durationMs: 560,
    },
    { type: 'node', nodeId: 'packaging', durationMs: 380 },
    {
      type: 'edge',
      canvas: 'downstream',
      connectionId: 'pkg-to-final-test',
      direction: 'forward',
      kind: 'primary',
      durationMs: 620,
    },
    { type: 'node', nodeId: 'final-test', durationMs: 380 },
    {
      type: 'edge',
      canvas: 'downstream',
      connectionId: 'final-test-to-post-si',
      direction: 'forward',
      kind: 'primary',
      durationMs: 600,
    },
    { type: 'node', nodeId: 'post-si-qual', durationMs: 680 },
    { type: 'pause', durationMs: 1800 },
  ],
  legend: [
    { kind: 'primary', label: 'Primary flow' },
    { kind: 'feedback', label: 'Iteration / feedback' },
    { kind: 'cross-cutting', label: 'Cross-cutting DFT' },
    { kind: 'external', label: 'External Foundry / OSAT / Test' },
    { kind: 'engineering', label: 'Engineering & Customer Eng' },
  ],
};

export function assertValidHeroFlowConfig(config: HeroFlowConfig): void {
  const validIds = new Set(config.stages.map((stage) => stage.id));
  const validConns = new Set(config.connections.map((conn) => conn.id));

  for (const conn of config.connections) {
    if (!validIds.has(conn.from) || !validIds.has(conn.to)) {
      throw new Error(`Invalid hero connection "${conn.id}": ${conn.from} -> ${conn.to}`);
    }
  }
  for (const step of config.animationSequence) {
    if (step.type === 'node' && !validIds.has(step.nodeId)) {
      throw new Error(`Invalid hero animation node: "${step.nodeId}"`);
    }
    if (step.type === 'edge' && !validConns.has(step.connectionId)) {
      throw new Error(`Invalid hero animation connection: "${step.connectionId}"`);
    }
  }
}

export function assertValidAsicFlowConfig(config: AsicFlowDiagramConfig): void {
  const validEngineeringIds = new Set(config.stages.map((stage) => stage.id));
  const validDownstreamIds = new Set(config.downstreamStages.map((stage) => stage.id));
  const validEngConnIds = new Set(config.connections.map((conn) => conn.id));
  const validDownConnIds = new Set(config.downstreamConnections.map((conn) => conn.id));

  for (const conn of config.connections) {
    if (!validEngineeringIds.has(conn.from) || !validEngineeringIds.has(conn.to)) {
      throw new Error(`Invalid ASIC connection "${conn.id}": ${conn.from} -> ${conn.to}`);
    }
  }
  for (const stageId of config.crossCutting.stages) {
    if (!validEngineeringIds.has(stageId)) {
      throw new Error(`Invalid cross-cutting DFT stage reference: "${stageId}"`);
    }
  }
  for (const conn of config.downstreamConnections) {
    if (!validDownstreamIds.has(conn.from) || !validDownstreamIds.has(conn.to)) {
      throw new Error(`Invalid downstream connection "${conn.id}": ${conn.from} -> ${conn.to}`);
    }
  }
  for (const step of config.animationSequence) {
    if (step.type === 'node') {
      const isEng = validEngineeringIds.has(step.nodeId as AsicStageId);
      const isDown = validDownstreamIds.has(step.nodeId as DownstreamStageId);
      if (!isEng && !isDown) {
        throw new Error(`Invalid animation step nodeId: "${step.nodeId}"`);
      }
    } else if (step.type === 'edge') {
      if (step.canvas === 'engineering' && !validEngConnIds.has(step.connectionId)) {
        throw new Error(`Invalid animation step engineering connection: "${step.connectionId}"`);
      }
      if (step.canvas === 'downstream' && !validDownConnIds.has(step.connectionId)) {
        throw new Error(`Invalid animation step downstream connection: "${step.connectionId}"`);
      }
    }
  }
}

export const UI_CONFIG = {
  navLinks: [
    { label: 'Capabilities', to: '/#capabilities' },
    { label: 'Process', to: '/#process' },
    { label: 'Approach', to: '/#why' },
    { label: 'Team', to: '/team' },
    { label: 'Careers', to: '/careers', showCountBadge: true },
    { label: 'Blog', to: '/blog' },
  ],
  navCta: {
    label: 'Start a Project',
    to: '/#contact',
  },
  heroCtas: {
    primary: { label: 'View Capabilities', to: '/#capabilities' },
    secondary: { label: 'Engage Us', to: '/#contact' },
  },
  asicFlow: ASIC_FLOW_CONFIG,
};
