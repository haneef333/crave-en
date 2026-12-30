// Little drawn ingredients that fly in around a bake: chocolate chunks,
// hazelnuts, walnuts, drips, sprinkles... Drawn for Crave En, no images needed.
import { AnimatePresence, motion } from 'motion/react'

const SHAPES = {
  chunk: (
    <>
      <path d="M5 13 21 4l14 9-3 18-19 5-9-11Z" fill="#2a140c" />
      <path d="M21 4l14 9-14 4-16-4Z" fill="#5b3424" />
      <path d="M21 17l11 14-19 5Z" fill="#1d0d07" />
    </>
  ),
  white: (
    <>
      <path d="M6 10 24 5l11 13-6 16-18 1-7-14Z" fill="#f3e3c6" />
      <path d="M24 5l11 13-15 1-14-9Z" fill="#fffaf0" />
      <path d="M20 19l9 15-18 1Z" fill="#dfc9a4" />
    </>
  ),
  hazelnut: (
    <>
      <ellipse cx="20" cy="23" rx="13" ry="12" fill="#a8693a" />
      <path d="M8 19c2-8 22-9 24 0-6-3-18-3-24 0Z" fill="#6e3f1f" />
      <path d="M20 9l2-5" stroke="#6e3f1f" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="15" cy="26" rx="4" ry="3" fill="#c48552" />
    </>
  ),
  walnut: (
    <>
      <path d="M20 5c4 0 7 2 8 5 4 0 7 4 6 8 3 2 3 7 0 9 0 4-4 8-8 7-2 2-4 2-6 2s-4 0-6-2c-4 1-8-3-8-7-3-2-3-7 0-9-1-4 2-8 6-8 1-3 4-5 8-5Z" fill="#b97f48" />
      <path d="M20 7v28" stroke="#7a4b26" strokeWidth="2" strokeLinecap="round" />
      <path d="M15 11c-3 2-3 5 0 7s3 5 0 7-2 5 1 7M25 11c3 2 3 5 0 7s-3 5 0 7 2 5-1 7" stroke="#8d5a2e" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  drip: (
    <>
      <path d="M20 4c6 10 12 16 12 23a12 12 0 0 1-24 0c0-7 6-13 12-23Z" fill="#3b1d10" />
      <path d="M15 24c0-3 2-6 4-9" stroke="#7a4a32" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
  sprinkle: (
    <>
      <rect x="4" y="9" width="16" height="6" rx="3" transform="rotate(-25 12 12)" fill="#f4c34f" />
      <rect x="18" y="20" width="16" height="6" rx="3" transform="rotate(35 26 23)" fill="#e98aa0" />
      <rect x="6" y="26" width="14" height="6" rx="3" transform="rotate(10 13 29)" fill="#fbf1e1" />
    </>
  ),
  vanilla: (
    <>
      <path d="M6 33C14 22 24 13 35 6" stroke="#3a2414" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g fill="#f5e6b8">
        <ellipse cx="13" cy="12" rx="3.6" ry="6" />
        <ellipse cx="13" cy="12" rx="3.6" ry="6" transform="rotate(72 13 12)" />
        <ellipse cx="13" cy="12" rx="3.6" ry="6" transform="rotate(144 13 12)" />
        <ellipse cx="13" cy="12" rx="3.6" ry="6" transform="rotate(216 13 12)" />
        <ellipse cx="13" cy="12" rx="3.6" ry="6" transform="rotate(288 13 12)" />
      </g>
      <circle cx="13" cy="12" r="2.4" fill="#f4c34f" />
    </>
  ),
  swirl: (
    <>
      <path d="M6 30c0-6 6-9 14-9s14 3 14 9-6 6-14 6-14 0-14-6Z" fill="#f6e7cf" />
      <path d="M10 22c0-5 5-8 10-8s10 3 10 8-5 5-10 5-10 0-10-5Z" fill="#fbf1e1" />
      <path d="M15 14c0-4 2-9 5-10 3 1 5 6 5 10s-2 5-5 5-5-1-5-5Z" fill="#fffaf2" />
      <path d="M9 30c4 2 18 2 22 0M13 21c3 2 11 2 14 0" stroke="#dcc39c" strokeWidth="1.5" fill="none" />
    </>
  ),
  biscuit: (
    <>
      <path d="M20 3l4 3 5-1 2 4 5 2-1 5 3 4-3 4 1 5-5 2-2 4-5-1-4 3-4-3-5 1-2-4-5-2 1-5-3-4 3-4-1-5 5-2 2-4 5 1Z" fill="#c98b4a" />
      <circle cx="20" cy="20" r="11" fill="none" stroke="#a96d33" strokeWidth="1.5" />
      <g fill="#a96d33"><circle cx="16" cy="17" r="1.4" /><circle cx="24" cy="17" r="1.4" /><circle cx="20" cy="23" r="1.4" /></g>
    </>
  ),
  bean: (
    <>
      <ellipse cx="20" cy="20" rx="10" ry="14" transform="rotate(25 20 20)" fill="#4a2a18" />
      <path d="M15 8c6 6-2 18 6 25" stroke="#2a160e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
  pineapple: (
    <>
      <path d="M5 33 20 6l15 27Z" fill="#f2c14e" />
      <path d="M11 25h18M14 19h12M9 30l8-14M31 30l-8-14" stroke="#d99a2b" strokeWidth="1.6" fill="none" />
    </>
  ),
  strawberry: (
    <>
      <path d="M20 37C10 31 5 22 7 15c2-5 8-6 13-4 5-2 11-1 13 4 2 7-3 16-13 22Z" fill="#d6293e" />
      <path d="M11 9c3 1 6 3 9 3 3 0 6-2 9-3-1 4-5 6-9 6s-8-2-9-6Z" fill="#3f8a3a" />
      <path d="M20 12V5" stroke="#3f8a3a" strokeWidth="2.4" strokeLinecap="round" />
      <g fill="#f8d77a"><circle cx="14" cy="19" r="1" /><circle cx="20" cy="18" r="1" /><circle cx="26" cy="19" r="1" /><circle cx="17" cy="25" r="1" /><circle cx="23" cy="25" r="1" /><circle cx="20" cy="31" r="1" /></g>
    </>
  ),
  blueberry: (
    <>
      <circle cx="20" cy="21" r="14" fill="#33406e" />
      <circle cx="15" cy="16" r="5" fill="#4d5c92" />
      <path d="M16 12l4 3 4-3-1 5h-6Z" fill="#1e2747" />
    </>
  ),
  velvet: (
    <>
      <path d="M6 14 20 7l14 7v14l-14 7-14-7Z" fill="#a32638" />
      <path d="M20 7l14 7-14 7-14-7Z" fill="#c9465a" />
      <path d="M20 21v14l14-7V14Z" fill="#7e1a2b" />
    </>
  ),
}

export const INGREDIENT_LABELS = {
  chunk: 'Dark chocolate',
  white: 'White chocolate',
  hazelnut: 'Hazelnuts',
  walnut: 'Walnuts',
  drip: 'Chocolate ganache',
  sprinkle: 'Sprinkles',
  vanilla: 'Vanilla',
  swirl: 'Buttercream',
  biscuit: 'Caramel biscuit',
  bean: 'Coffee',
  pineapple: 'Pineapple',
  velvet: 'Red velvet',
  strawberry: 'Strawberries',
  blueberry: 'Blueberries',
}

// The main ingredient in a flavour name, e.g. "Walnut" -> walnut
const KEYWORDS = [
  [/ferrero|rocher|nutella|hazelnut/i, 'hazelnut'],
  [/walnut/i, 'walnut'],
  [/red velvet/i, 'velvet'],
  [/berr/i, 'strawberry'],
  [/biscoff|lotus|caramel/i, 'biscuit'],
  [/mocha|coffee/i, 'bean'],
  [/pineapple/i, 'pineapple'],
  [/vanilla/i, 'vanilla'],
  [/white/i, 'white'],
  [/chocolate|truffle|chip|classic|new york|cocoa/i, 'chunk'],
]
const primaryFor = label => KEYWORDS.find(([rx]) => rx.test(label))?.[1] || 'swirl'

// What goes with each main ingredient when one flavour is chosen
const COMPANIONS = {
  hazelnut: ['hazelnut', 'drip', 'chunk'],
  walnut: ['walnut', 'chunk', 'drip'],
  velvet: ['velvet', 'swirl', 'white'],
  strawberry: ['strawberry', 'blueberry', 'swirl'],
  biscuit: ['biscuit', 'drip', 'white'],
  bean: ['bean', 'chunk', 'swirl'],
  pineapple: ['pineapple', 'swirl', 'sprinkle'],
  vanilla: ['vanilla', 'swirl', 'sprinkle'],
  white: ['white', 'chunk', 'swirl'],
  chunk: ['chunk', 'drip', 'white'],
  swirl: ['swirl', 'sprinkle', 'vanilla'],
}

const BY_CATEGORY = {
  Cakes: ['vanilla', 'swirl', 'sprinkle'],
  Brownies: ['chunk', 'walnut', 'drip'],
  Cookies: ['chunk', 'white', 'biscuit'],
  Cupcakes: ['swirl', 'sprinkle', 'vanilla'],
  'Dream Cake': ['chunk', 'drip', 'hazelnut'],
}
// Items with their own mix, whatever their category
const BY_SLUG = {
  'bowl-cake': ['drip', 'hazelnut', 'chunk'],
  cheesecake: ['strawberry', 'biscuit', 'blueberry'],
}

// Three ingredients for a product: from the chosen flavour if there is one,
// otherwise one from each of its flavours (so the card shows what's on offer)
export function ingredientsFor(product, flavour) {
  if (flavour) return COMPANIONS[primaryFor(flavour)]
  const fromFlavours = [...new Set((product?.flavours || []).map(f => primaryFor(f.label)))]
  if (BY_SLUG[product?.slug] && !product.flavours?.length) return BY_SLUG[product.slug]
  const fill = BY_SLUG[product?.slug] || BY_CATEGORY[product?.category] || COMPANIONS.swirl
  return [...new Set([...fromFlavours, ...fill])].slice(0, 3)
}

// Where the pieces land around a round plate, in % of the plate's size.
// Each ingredient is used twice, at two sizes.
const SPOTS = [
  { x: -10, y: 14, s: 1, r: -18 },
  { x: 84, y: 2, s: 0.78, r: 28 },
  { x: 90, y: 60, s: 1.08, r: 12 },
  { x: -2, y: 72, s: 0.72, r: 40 },
  { x: 58, y: -10, s: 0.62, r: -34 },
  { x: 30, y: 90, s: 0.8, r: 16 },
]

export function IngredientShape({ name, className = '' }) {
  return (
    <svg className={`ingredient-shape ${className}`} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      {SHAPES[name] || SHAPES.swirl}
    </svg>
  )
}

// The pieces fly in from the left to their spots, and out to the right when the
// bake is no longer hovered or in view. `active` turns them on.
export function IngredientBurst({ items, active, size = 18 }) {
  const pieces = SPOTS.map((spot, i) => ({ ...spot, name: items[i % items.length], i }))
  return (
    <div className="ingredient-burst" aria-hidden="true">
      <AnimatePresence>
        {active && pieces.map(p => (
          <motion.span
            key={`${p.name}-${p.i}`}
            className="ingredient-piece"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${size * p.s}%` }}
            initial={{ x: '-260%', opacity: 0, rotate: p.r - 90, scale: 0.6 }}
            animate={{ x: 0, opacity: 1, rotate: p.r, scale: 1, transition: { type: 'spring', stiffness: 170, damping: 18, delay: p.i * 0.045 } }}
            exit={{ x: '260%', opacity: 0, rotate: p.r + 90, transition: { duration: 0.35, ease: [0.55, 0, 1, 0.45], delay: p.i * 0.02 } }}
          >
            <IngredientShape name={p.name} />
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}

// The ingredient names slide in one after another, left to right
export function IngredientTags({ items, active }) {
  return (
    <ul className="ingredient-tags" aria-label="Made with">
      {items.map((name, i) => (
        <motion.li
          key={name}
          initial={false}
          animate={active ? { x: 0, opacity: 1 } : { x: -16, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1], delay: active ? 0.12 + i * 0.07 : 0 }}
        >
          <IngredientShape name={name} />
          {INGREDIENT_LABELS[name]}
        </motion.li>
      ))}
    </ul>
  )
}
