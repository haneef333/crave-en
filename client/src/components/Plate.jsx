// A bake on a round plate, with its ingredients flying in around it.
// Used by the menu cards, the home page hero and the product sheet.
// `photo` ({ src, alt }) shows a particular photo instead of the product's own,
// `inside` is the same bake broken open. `showInside` fades it in; with
// `insideToggle` the plate also shows it on hover and has a "See inside" button.
import { useState } from 'react'
import { motion } from 'motion/react'
import ProductArt, { productInside } from './ProductArt'
import { IngredientBurst } from './Ingredients'

export default function Plate({
  product,
  photo,
  inside,
  showInside = false,
  insideToggle = false,
  insideButton = true,
  ingredients,
  active = false,
  className = '',
  layoutId,
  artRef,
  eager = false,
  burstSize,
  children,
}) {
  const [peek, setPeek] = useState(false)
  const [pinned, setPinned] = useState(false)
  // With a photo given, only its own inside photo counts; otherwise the product's own
  const insideSrc = photo ? (inside || null) : (inside === undefined ? productInside(product) : inside)
  const hasInside = Boolean(insideSrc)
  const open = showInside || (insideToggle && (peek || pinned))
  const hoverProps = insideToggle && hasInside
    ? { onPointerEnter: e => e.pointerType === 'mouse' && setPeek(true), onPointerLeave: () => setPeek(false) }
    : {}

  return (
    <div className={`plate${active ? ' is-active' : ''} ${className}`} {...hoverProps}>
      <IngredientBurst items={ingredients} active={active} size={burstSize} />
      <motion.div
        className="plate-dish"
        animate={{ rotate: active ? 6 : 0, scale: active ? 1.03 : 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 20 }}
      >
        <ProductArt
          product={product}
          src={photo?.src}
          alt={photo?.alt}
          inside={insideSrc}
          showInside={open}
          layoutId={layoutId}
          artRef={artRef}
          eager={eager}
          className="plate-art"
        />
        {children}
      </motion.div>
      {insideToggle && insideButton && hasInside && (
        <button type="button" className="inside-toggle" aria-pressed={pinned} onClick={() => setPinned(v => !v)}>
          {pinned ? 'See it whole' : 'See inside'}
        </button>
      )}
    </div>
  )
}
