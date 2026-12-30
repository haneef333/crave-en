// The bakery's photographs. The files live in client/public/photos/.
// While a slot is null, the page shows the drawn bakes in its place.

const H = '/photos/home/'
const M = '/photos/menu/'

export const PHOTOS = {
  // One wide (16:9) photo for the opening screen, e.g. lots of bakes on a table seen from
  // above. Leave null to show the drifting wall of bake photos instead.
  cover: null,
  // Several bakes together (used where a general picture is needed)
  hero: `${H}brownie-box.webp`,
  // The cake in "Celebrate with cake": plain on top, so the customer's message shows there
  cakes: [`${H}celebrate.webp`],
  // How an order is made: one photo per step, in order
  process: [`${H}bento-cake.webp`, `${H}customised-cake.webp`, `${H}brownie-stack.webp`, `${H}brownie-box.webp`],
  // The second small round photo in the pickup and delivery sentence
  visit: `${H}cookie-box.webp`,
}

export const PHOTO_ALT = {
  hero: 'Four brownies in a white box with a window',
  cakes: ['A round white cake piped with blue and cream shells and pearls'],
  process: [
    'A lilac bento cake in its box, with a slice cut',
    'A white birthday cake with a big red sugar bow, pearls and a gold "Happy Birthday" topper',
    'A stack of fudgy brownies drizzled with chocolate',
    'Four brownies boxed and ready to go',
  ],
  visit: 'Three cookies packed in a kraft box with a window',
}

// The arch-topped photos that slide past at the top of the home page, in order
export const KITCHEN = [
  { src: `${H}nutella-brownie.webp`, alt: 'A Nutella brownie broken in half, with a hazelnut on top' },
  { src: `${H}customised-cake.webp`, alt: 'A white birthday cake with a big red sugar bow, pearls and a gold "Happy Birthday" topper' },
  { src: `${H}cookie-broken.webp`, alt: 'A chocolate chip cookie broken in two' },
  { src: `${H}cheesecake.webp`, alt: 'A mixed berry cheesecake with a slice cut out' },
  { src: `${H}dream-cake.webp`, alt: 'A dream cake in its tin, topped with chocolate bars, truffles and banana chips' },
  { src: `${H}tier-cake.webp`, alt: 'A three-tier white cake with red roses, one slice cut' },
  { src: `${H}red-velvet-cookie.webp`, alt: 'A red velvet cookie pulled apart, with white chocolate inside' },
  { src: `${H}bowl-cake.webp`, alt: 'A chocolate bowl cake swirled with hazelnut spread and topped with hazelnuts' },
  { src: `${H}book-cake.webp`, alt: 'A cake made to look like an open book, with flowers' },
  { src: `${H}caramel-cheesecake.webp`, alt: 'A Biscoff cheesecake under a caramel drip, with sugar pearls' },
  { src: `${H}bento-cake.webp`, alt: 'A lilac bento cake in its box, with a slice cut' },
  { src: `${H}brownie-stack.webp`, alt: 'A stack of fudgy brownies drizzled with chocolate' },
]

// The main photo for each menu item, by product slug, and (where there is one)
// the same bake broken open, shown when you point at it. A photo the owner
// uploads in "Manage menu" always wins.
export const PRODUCT_PHOTOS = {
  'bento-cake': `${M}bento-cake.webp`,
  cake: `${M}cake.webp`,
  'customized-cake': `${M}customised-cake.webp`,
  'bowl-cake': `${M}bowl-cake.webp`,
  cheesecake: `${M}cheesecake.webp`,
  'dream-cake': `${M}dream-cake.webp`,
  brownies: `${M}brownie-nutella.webp`,
  cookies: `${M}cookie-chocochip.webp`,
}
export const PRODUCT_INSIDE = {
  'bento-cake': `${M}bento-cake-inside.webp`,
  cake: `${M}cake-inside.webp`,
  cheesecake: `${M}cheesecake-inside.webp`,
  brownies: `${M}brownie-nutella-inside.webp`,
  cookies: `${M}cookie-chocochip-inside.webp`,
}

// Photos for single flavours. The menu shows each of these flavours as its own
// card ("Nutella brownie", "Walnut brownie"…), in this order. A flavour is found
// by its name, so renaming it in "Manage menu" keeps its photo if the key word stays.
export const FLAVOUR_PHOTOS = {
  brownies: [
    { match: /nutella|hazelnut/i, src: `${M}brownie-nutella.webp`, inside: `${M}brownie-nutella-inside.webp` },
    { match: /walnut/i, src: `${M}brownie-walnut.webp`, inside: `${M}brownie-walnut-inside.webp` },
    { match: /chip|classic|choc/i, src: `${M}brownie-chocochip.webp`, inside: `${M}brownie-chocochip-inside.webp` },
    { match: /biscoff/i, src: `${M}brownie-biscoff.webp`, inside: `${M}brownie-biscoff-inside.webp` },
  ],
  cookies: [
    { match: /chip/i, src: `${M}cookie-chocochip.webp`, inside: `${M}cookie-chocochip-inside.webp` },
    { match: /red velvet/i, src: `${M}cookie-red-velvet.webp`, inside: `${M}cookie-red-velvet-inside.webp` },
    { match: /double|triple|choc/i, src: `${M}cookie-chocolate.webp`, inside: null },
  ],
  cheesecake: [
    { match: /berr/i, src: `${M}cheesecake.webp`, inside: `${M}cheesecake-inside.webp` },
    { match: /biscoff|caramel/i, src: `${M}cheesecake-biscoff.webp`, inside: null },
  ],
}

// The photo rule for one flavour of a product, or null
export function flavourPhoto(product, flavourLabel) {
  if (!flavourLabel) return null
  return (FLAVOUR_PHOTOS[product?.slug] || []).find(r => r.match.test(flavourLabel)) || null
}
