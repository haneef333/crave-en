// Little ink drawings that ride along between the photos in the moving strip.
// Drawn for Crave En: the whisk from the logo, a bitten cookie, a stack of
// brownies and a bowl cake with its spoon.
const INK = 'var(--ink)'
const CARAMEL = '#d9a066'
const CREAM = '#fff8ec'
const line = { stroke: INK, strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' }

const DOODLES = {
  whisk: (
    <g transform="rotate(-16 60 70)">
      <path d="M60 86C34 66 33 18 60 8c27 10 26 58 0 78Z" fill={CREAM} {...line} />
      <path d="M60 86C47 66 47 22 60 10c13 12 13 56 0 76Z" fill="none" {...line} />
      <path d="M60 86V10" fill="none" {...line} />
      <rect x="51" y="84" width="18" height="48" rx="9" fill={INK} />
      <path d="M57 96v24" stroke={CREAM} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M22 30l-9-4M20 48h-10M98 30l9-4M100 48h10" fill="none" {...line} strokeWidth="2.6" />
    </g>
  ),
  cookie: (
    <>
      <path
        d="M78 14c-4 7-1 15 7 17 4 9 13 11 19 7 7 20 2 42-16 54-20 13-48 9-61-10C13 63 14 38 31 23 44 12 62 9 78 14Z"
        fill={CARAMEL} {...line}
      />
      <g fill={INK}>
        <path d="M38 40l9-3 3 8-8 4Z" />
        <path d="M62 52l10-2 2 9-9 3Z" />
        <path d="M40 72l8-2 3 8-9 2Z" />
        <path d="M74 78l7-4 4 7-7 4Z" />
        <path d="M56 28l7 1-1 7-7-1Z" />
      </g>
      <g fill={INK}><circle cx="98" cy="20" r="2.6" /><circle cx="108" cy="30" r="2" /><circle cx="90" cy="10" r="1.8" /></g>
    </>
  ),
  brownies: (
    <>
      <path d="M18 92l42-14 42 14-42 14Z" fill="#7a4a2c" {...line} />
      <path d="M18 92v14l42 14V106Z" fill="#4a2a18" {...line} />
      <path d="M102 92v14l-42 14V106Z" fill="#5e3720" {...line} />
      <path d="M26 58l36-12 36 12-36 12Z" fill="#7a4a2c" {...line} />
      <path d="M26 58v14l36 12V70Z" fill="#4a2a18" {...line} />
      <path d="M98 58v14L62 84V70Z" fill="#5e3720" {...line} />
      <path d="M36 56c6-4 8 4 14 0s8 4 14 0 8 4 14 0 8 4 12 1" fill="none" stroke={CARAMEL} strokeWidth="4" strokeLinecap="round" />
      <path d="M44 30c0-8 8-8 8-16M64 30c0-8 8-8 8-16" fill="none" {...line} strokeWidth="2.6" />
    </>
  ),
  bowl: (
    <>
      <path d="M86 14L64 58" {...line} strokeWidth="5" />
      <ellipse cx="88" cy="11" rx="9" ry="6" transform="rotate(-30 88 11)" fill={CREAM} {...line} />
      <path d="M14 56h92l-8 40c-2 10-10 16-20 16H42c-10 0-18-6-20-16Z" fill={CARAMEL} {...line} />
      <path d="M14 56c8-10 84-10 92 0-8 8-84 8-92 0Z" fill="#3b1d10" {...line} />
      <path d="M30 55c6-3 10 3 16 0s10 3 16 0 10 3 16 0 8 2 12 0" fill="none" stroke={CARAMEL} strokeWidth="3" strokeLinecap="round" />
      <path d="M34 80h52" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="2 8" />
    </>
  ),
}

export const DOODLE_NAMES = Object.keys(DOODLES)

export default function Doodle({ name, className = '' }) {
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 120 140" aria-hidden="true" focusable="false">
      {DOODLES[name] || DOODLES.whisk}
    </svg>
  )
}
