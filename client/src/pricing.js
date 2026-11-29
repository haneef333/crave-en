// Live price preview while choosing options. The server does the same maths
// when the order is placed, and its answer is the one that counts.

export function defaultOptions(product) {
  const opts = {}
  if (product.sizes?.length) opts.size = product.sizes[0].label
  if (product.flavours?.length) opts.flavour = product.flavours[0].label
  return opts
}

// Price of one size and flavour, before eggless. A flavour's extra is for the
// base size, so it grows with the cake: a 2 kg cake pays it twice.
export function priceFor(product, sizeLabel, flavourLabel) {
  const size = product.sizes?.find(s => s.label === sizeLabel)
  const flavour = product.flavours?.find(f => f.label === flavourLabel)
  const base = size ? size.price : product.price
  return base + Math.round((flavour?.extra || 0) * (size?.recipeScale || 1))
}

export function unitPriceFor(product, options = {}) {
  let price = priceFor(product, options.size, options.flavour)
  if (options.eggless && product.egglessExtra != null) price += product.egglessExtra
  return price
}

// Flavours under their headings, in menu order: [{ group: 'Classic flavours', flavours: […] }]
export function flavourGroups(product) {
  const groups = []
  for (const f of product.flavours || []) {
    const name = f.group || ''
    let g = groups.find(x => x.group === name)
    if (!g) groups.push((g = { group: name, flavours: [] }))
    g.flavours.push(f)
  }
  return groups
}

// Drop empty values so the same choices always produce the same cart line
export function cleanOptions(options = {}) {
  const out = {}
  for (const [k, v] of Object.entries(options)) {
    if (v === undefined || v === null || v === '' || v === false || v === 0) continue
    out[k] = typeof v === 'string' ? v.trim() : v
  }
  return out
}

export function optionsKey(options = {}) {
  return Object.keys(options).sort().map(k => `${k}=${options[k]}`).join('&')
}

// "1 kg, Chocolate, eggless"
export function variantLabel(options = {}) {
  return [options.size, options.flavour, options.eggless ? 'eggless' : null].filter(Boolean).join(', ')
}

// "Birthday. Message: "Happy Birthday Sana". 5 candles."
export function celebrationLabel(options = {}) {
  const parts = []
  if (options.occasion) parts.push(options.occasion)
  if (options.message) parts.push(`Message: “${options.message}”`)
  if (options.candles) parts.push(`${options.candles} candle${options.candles > 1 ? 's' : ''}`)
  return parts.join('. ')
}

// True when the size or flavour changes the price, so the menu shows "from ₹250"
export const priceVaries = product =>
  (product.sizes?.length || 0) > 1 || Boolean(product.flavours?.some(f => f.extra > 0))

export const hasOptions = product =>
  Boolean(product.sizes?.length || product.flavours?.length || product.egglessExtra != null || product.customizable)
