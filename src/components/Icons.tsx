import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

const base = (p: P) => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  ...p
})

export const IconHome = (p: P) => (
  <svg {...base(p)}><path d="M4 10.5 12 4l8 6.5" /><path d="M6 10v9h12v-9" /><path d="M10 19v-5h4v5" /></svg>
)
export const IconDumbbell = (p: P) => (
  <svg {...base(p)}><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" /></svg>
)
export const IconPlan = (p: P) => (
  <svg {...base(p)}><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h3M8 17h6" /></svg>
)
export const IconChart = (p: P) => (
  <svg {...base(p)}><path d="M4 19V5" /><path d="M4 19h16" /><path d="M7 15l3.5-4 3 2.5L20 7" /></svg>
)
export const IconSettings = (p: P) => (
  <svg {...base(p)}><path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h10M18 17h2" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="16" cy="17" r="2" /></svg>
)
export const IconBack = (p: P) => (
  <svg {...base(p)}><path d="M9 6l6 6-6 6" /></svg>
)
export const IconCheck = (p: P) => (
  <svg {...base(p)}><path d="M5 12.5l4.5 4.5L19 7" /></svg>
)
export const IconPlay = (p: P) => (
  <svg {...base(p)}><path d="M8 5.5v13l11-6.5z" /></svg>
)
export const IconPlus = (p: P) => (
  <svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>
)
export const IconMinus = (p: P) => (
  <svg {...base(p)}><path d="M5 12h14" /></svg>
)
export const IconSearch = (p: P) => (
  <svg {...base(p)}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
)
export const IconTimer = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="13" r="7.5" /><path d="M12 9.5V13l2.5 1.5M9 2.5h6" /></svg>
)
export const IconClose = (p: P) => (
  <svg {...base(p)}><path d="M6 6l12 12M18 6L6 18" /></svg>
)
export const IconWarn = (p: P) => (
  <svg {...base(p)}><path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17.2v.1" /></svg>
)
export const IconSwap = (p: P) => (
  <svg {...base(p)}><path d="M4 8h13l-3-3M20 16H7l3 3" /></svg>
)
export const IconTrash = (p: P) => (
  <svg {...base(p)}><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" /></svg>
)
export const IconDownload = (p: P) => (
  <svg {...base(p)}><path d="M12 4v11M8 11l4 4 4-4M5 20h14" /></svg>
)
export const IconUpload = (p: P) => (
  <svg {...base(p)}><path d="M12 20V9M8 13l4-4 4 4M5 4h14" /></svg>
)
export const IconFlame = (p: P) => (
  <svg {...base(p)}><path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 1.5 3.2C11 8.5 12 5.5 12 3z" /></svg>
)
export const IconTrophy = (p: P) => (
  <svg {...base(p)}><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 5H5v2a3 3 0 0 0 3 3M16 5h3v2a3 3 0 0 1-3 3" /><path d="M12 13v4M9 20h6" /></svg>
)
export const IconYoutube = (p: P) => (
  <svg {...base(p)}><rect x="3" y="6" width="18" height="12" rx="4" /><path d="M11 9.5l4 2.5-4 2.5z" /></svg>
)
export const IconTarget = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>
)
export const IconShare = (p: P) => (
  <svg {...base(p)}><path d="M12 16V4M8 8l4-4 4 4" /><path d="M5 14v5h14v-5" /></svg>
)

export const IconEdit = (p: P) => (
  <svg {...base(p)}><path d="M4 20h4l10-10-4-4L4 16z" /><path d="M14 6l4 4" /></svg>
)
