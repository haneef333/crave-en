import { useState } from 'react'
import { motion } from 'motion/react'
import { CakeSlice, Cookie, Croissant, Cupcake, Dessert, Grid2x2, Wheat } from 'lucide-react'
import { assetUrl } from '../utils'
import { PRODUCT_PHOTOS } from '../photos'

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

// The picture to show for a product: the owner's upload, else the bakery's own photo of it
export function productPhoto(product) {
  if (product?.imageUrl) return assetUrl(product.imageUrl)
  return PRODUCT_PHOTOS[product?.slug] || null
}

// layoutId lets the picture morph between the menu card and the product sheet.
export default function ProductArt({ product, className = '', eager = false, plate, layoutId, artRef, radius }) {
  const [imageFailed, setImageFailed] = useState(false)
  const style = {
    ...(plate ? { background: plate } : {}),
    ...(radius !== undefined ? { borderRadius: radius } : {}),
  }
  const Wrapper = layoutId ? motion.div : 'div'
  const wrapperProps = layoutId ? { layoutId, transition: { type: 'spring', stiffness: 260, damping: 30 } } : {}

  const photo = productPhoto(product)
  if (photo && !imageFailed) {
    return (
      <Wrapper ref={artRef} className={`product-art ${className}`} style={style} {...wrapperProps}>
        <img
          src={photo}
          alt={product.name}
          width="900"
          height="900"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setImageFailed(true)}
        />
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
