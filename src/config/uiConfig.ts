export interface SchematicNodeConfig {
  id: string;
  label: string;
  active: boolean;
  position:
    | 'top-left'
    | 'mid-left'
    | 'bottom-left'
    | 'top-right'
    | 'mid-right'
    | 'bottom-right'
    | 'bottom-center';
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
  schematic: {
    title: 'SYSTEM_ARCH_v1.2',
    status: 'STATUS: ACTIVE',
    nodes: [
      { id: 'arch-spec', label: 'ARCH_SPEC', active: false, position: 'top-left' },
      { id: 'rtl-design', label: 'RTL_DESIGN', active: true, position: 'mid-left' },
      { id: 'verification', label: 'VERIFICATION', active: true, position: 'bottom-left' },
      { id: 'ip-integration', label: 'IP_INTEGRATION', active: false, position: 'top-right' },
      { id: 'synth-dft', label: 'SYNTH_DFT', active: true, position: 'mid-right' },
      { id: 'physical-design', label: 'PHYSICAL_DESIGN', active: true, position: 'bottom-right' },
      { id: 'tape-out', label: 'TAPE_OUT', active: true, position: 'bottom-center' },
    ] satisfies SchematicNodeConfig[],
  },
  inquiryOptions: [
    'SoC / ASIC RTL Design',
    'Functional Verification (UVM / Formal)',
    'Design for Test (DFT)',
    'Physical Design & STA Signoff',
    'Post-Silicon Validation',
    'Turnkey ASIC / Dedicated ODC',
  ],
};
