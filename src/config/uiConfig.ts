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
    title: 'ASIC Engineering Flow',
    status: 'Spec to Silicon',
    nodes: [
      { id: 'arch', label: 'Architecture', active: false, position: 'top-left' },
      { id: 'rtl', label: 'RTL Design', active: true, position: 'mid-left' },
      { id: 'verif', label: 'Verification', active: true, position: 'bottom-left' },
      { id: 'synth-dft', label: 'Synth & DFT', active: false, position: 'top-right' },
      { id: 'pd', label: 'Physical Design', active: true, position: 'mid-right' },
      { id: 'tapeout', label: 'Tape-Out', active: true, position: 'bottom-right' },
      { id: 'post-si', label: 'Post-Si & Ramp', active: true, position: 'bottom-center' },
    ] satisfies SchematicNodeConfig[],
  },
  inquiryOptions: [
    'SoC & ASIC Design',
    'Functional Verification',
    'Design for Test (DFT)',
    'Physical Design & Signoff',
    'Post-Silicon Validation',
    'Turnkey ASIC',
    'Dedicated ODC Pod',
  ],
  freeEmailDomains: [
    'gmail.com',
    'googlemail.com',
    'yahoo.com',
    'hotmail.com',
    'outlook.com',
    'live.com',
    'icloud.com',
    'proton.me',
    'protonmail.com',
  ],
};
