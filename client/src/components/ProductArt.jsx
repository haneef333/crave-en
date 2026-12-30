import { useState } from 'react'
import { motion } from 'motion/react'
import { CakeSlice, Cookie, Croissant, Cupcake, Dessert, Grid2x2, Wheat } from 'lucide-react'
import { assetUrl } from '../utils'
import { PRODUCT_INSIDE, PRODUCT_PHOTOS, flavourPhoto } from '../photos'

// Until an item has a photo it shows a line icon for its kind on the panel colour.
// The old sample categories stay in the list because past orders still show them.
const ICONS = {
  Cakes: CakeSlice,
  Brownies: Grid2x2,
  Cookies: Cookie,
  Cupcakes: Cupcake,
  'Dream Cake': Dessert,
  Breads: Wheat,
  Pastries: Croissant,
  'Muffins & Scones': Cupcake,
}

// The picture to show for a product: the owner's upload, else the bakery's own photo
// of it (of the chosen flavour, when there is one)
export function productPhoto(product, flavour) {
  if (product?.imageUrl) return assetUrl(product.imageUrl)
  return flavourPhoto(product, flavour)?.src || PRODUCT_PHOTOS[product?.slug] || null
}

// The same bake broken open, when there is a photo of that (only for the bakery's own photos)
export function productInside(product) {
  if (product?.imageUrl) return null
  return PRODUCT_INSIDE[product?.slug] || null
}

// layoutId lets the picture morph between the menu card and the product sheet.
// `src` and `alt` show a different photo (e.g. one flavour); `inside` is that bake
// broken open, faded in on top while `showInside` is true.
export default function ProductArt({ product, className = '', eager = false, plate, layoutId, artRef, radius, src, alt, inside, showInside = false, flavour }) {
  // Photos that failed to load; the next one in line is tried before the drawn icon
  const [failed, setFailed] = useState(() => new Set())
  const style = {
    ...(plate ? { background: plate } : {}),
    ...(radius !== undefined ? { borderRadius: radius } : {}),
  }
  const Wrapper = layoutId ? motion.div : 'div'
  const wrapperProps = layoutId ? { layoutId, transition: { type: 'spring', stiffness: 260, damping: 30 } } : {}

  const photo = [src, productPhoto(product, flavour), productPhoto(product)].find(p => p && !failed.has(p))
  const insidePhoto = inside === undefined ? (src || flavour ? null : productInside(product)) : inside
  if (photo) {
    return (
      <Wrapper ref={artRef} className={`product-art ${insidePhoto && showInside ? 'show-inside ' : ''}${className}`} style={style} {...wrapperProps}>
        <img
          className="art-whole"
          src={photo}
          alt={alt || product.name}
          width="900"
          height="900"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(prev => new Set(prev).add(photo))}
        />
        {insidePhoto && (
          <img className="art-inside" src={insidePhoto} alt="" width="900" height="900" loading={eager ? 'eager' : 'lazy'} decoding="async" />
        )}
      </Wrapper>
    )
  }

  const Icon = ICONS[product.category] || CakeSlice
  return (
    <Wrapper ref={artRef} className={`product-art is-placeholder ${className}`} style={style} role="img" aria-label={product.name} {...wrapperProps}>
      <Icon className="product-art-icon" strokeWidth={1.25} aria-hidden="true" />
    </Wrapper>
  )
}
