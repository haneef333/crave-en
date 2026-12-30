// Bakes with photos of two or more of their flavours are shown as one card per
// flavour ("Nutella brownie", "Walnut brownie"…). Each card opens the same menu
// item with its flavour already chosen, so ordering and prices are unchanged.
import { FLAVOUR_PHOTOS, flavourPhoto } from './photos'
import { priceFor } from './pricing'

const NOUNS = { Brownies: 'brownie', Cookies: 'cookie' }
// Items whose flavour cards are named after the item, not its category
const NOUN_BY_SLUG = { cheesecake: 'cheesecake' }

function flavourName(product, flavour) {
  const noun = NOUN_BY_SLUG[product.slug] || NOUNS[product.category]
  if (!noun || flavour.toLowerCase().includes(noun)) return flavour
  return `${flavour} ${noun}`
}

// { cards: [{ flavour, name, photo, inside }], others: ['New York style', …] } or null
export function flavourCards(product) {
  const rules = FLAVOUR_PHOTOS[product?.slug]
  // A photo the owner uploads in "Manage menu" wins, and the item goes back to one card
  if (!rules || product.imageUrl || !product.flavours?.length) return null
  const used = new Set()
  const cards = []
  for (const rule of rules) {
    const f = product.flavours.find(x => !used.has(x.label) && rule.match.test(x.label))
    if (!f) continue
    used.add(f.label)
    const name = flavourName(product, f.label)
    cards.push({ flavour: f.label, name, photo: { src: rule.src, alt: name }, inside: rule.inside || null })
  }
  if (cards.length < 2) return null
  return { cards, others: product.flavours.filter(f => !used.has(f.label)).map(f => f.label) }
}

// The cards to show for a list of products: [{ key, product, flavour?, name?, photo?, inside? }]
export function menuEntries(products) {
  const out = []
  for (const product of products) {
    const split = flavourCards(product)
    if (!split) out.push({ key: product._id, product })
    else for (const c of split.cards) out.push({ key: `${product._id}:${c.flavour}`, product, ...c })
  }
  return out
}

// Plate props for the chosen flavour's photo ({ photo, inside }), or {} for the item's own photo
export function platePhotoFor(product, flavour) {
  if (product?.imageUrl) return {}
  const rule = flavourPhoto(product, flavour)
  return rule ? { photo: { src: rule.src, alt: `${product.name}, ${flavour}` }, inside: rule.inside || null } : {}
}

// The layoutId a card uses, so the sheet opened from it morphs out of the right picture
export function artLayoutId(product, flavour) {
  const split = flavour && flavourCards(product)?.cards.some(c => c.flavour === flavour)
  return `art-${product._id}${split ? `:${flavour}` : ''}`
}

// Lowest price of one flavour across the item's sizes
export function flavourFromPrice(product, flavour) {
  if (!product.sizes?.length) return priceFor(product, undefined, flavour)
  return Math.min(...product.sizes.map(s => priceFor(product, s.label, flavour)))
}
