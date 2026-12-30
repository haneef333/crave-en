import { useRef } from 'react'
import { Check, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Plate from './Plate'
import QuantityStepper from './QuantityStepper'
import { IngredientTags, ingredientsFor } from './Ingredients'
import { useCart } from '../context/CartContext'
import { useFlyToCart } from '../context/FlyToCartContext'
import { useToast } from '../context/ToastContext'
import { remainingFor } from '../hooks/useBakeryData'
import { useCentreActive } from '../hooks/useCentreActive'
import { formatPrice, noticeLabel } from '../utils'
import { hasOptions, priceVaries } from '../pricing'
import { flavourFromPrice } from '../menuCards'
import { Stars } from './Stars'

const isPlainClick = e => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

// Anything to choose besides the flavour?
const hasOtherOptions = product =>
  Boolean(product.sizes?.length || product.egglessExtra != null || product.customizable)

// A bake on its plate. Hover it (or scroll it to the middle of a phone screen)
// and its ingredients fly in around it; with the mouse over it, a bake that has
// a broken-open photo shows its inside.
// With `flavour` (and its `name`, `photo`, `inside`) the card is one flavour of the item,
// e.g. "Nutella brownie", and orders that flavour.
export default function ProductCard({ product, availability, onOpen, flavour, name, photo, inside }) {
  const { add, quantityOf, quantityOfFlavour, setQuantity, plainLineId, lineIdOf, quantityOfLine } = useCart()
  const { fly } = useFlyToCart()
  const toast = useToast()
  const artRef = useRef(null)
  const cardRef = useRef(null)
  const navigate = useNavigate()
  const { active, hovered, hoverProps } = useCentreActive(cardRef)
  const title = name || product.name
  const starter = flavour ? { flavour } : undefined
  // A flavour card adds that flavour straight away when there is nothing else to choose
  const quickOptions = flavour ? (hasOtherOptions(product) ? null : { flavour }) : (hasOptions(product) ? null : {})
  const lineId = quickOptions && (flavour ? lineIdOf(product._id, quickOptions) : plainLineId(product._id))
  const inCart = flavour ? quantityOfFlavour(product._id, flavour) : quantityOf(product._id)
  const inLine = lineId ? quantityOfLine(lineId) : 0
  const canMake = remainingFor(product, availability, 0)
  const soldOut = canMake === 0
  const atLimit = canMake !== null && quantityOf(product._id) >= canMake
  const ingredients = ingredientsFor(product, flavour)
  const price = flavour ? flavourFromPrice(product, flavour) : (product.fromPrice ?? product.price)
  const from = flavour ? (product.sizes?.length || 0) > 1 : priceVaries(product)
  const openSheet = () => (onOpen ? onOpen(product, starter) : navigate(`/menu/${product.slug}`, { state: { initialOptions: starter } }))

  function addOne() {
    fly(artRef.current, product, flavour)
    add(product, 1, quickOptions)
    toast(`Added ${title}`)
  }

  return (
    <article ref={cardRef} className={`product-card${soldOut ? ' is-sold-out' : ''}`} {...hoverProps}>
      <Link
        to={`/menu/${product.slug}`}
        state={starter ? { initialOptions: starter } : undefined}
        className="product-card-link"
        onClick={e => {
          // A normal click opens the quick-view sheet; ctrl/cmd-click still opens the full page
          if (onOpen && isPlainClick(e)) { e.preventDefault(); onOpen(product, starter) }
        }}
      >
        <Plate
          product={product}
          photo={photo}
          inside={photo ? inside : undefined}
          showInside={hovered && !soldOut}
          ingredients={ingredients}
          active={active && !soldOut}
          layoutId={onOpen ? `art-${product._id}${flavour ? `:${flavour}` : ''}` : undefined}
          artRef={artRef}
          className="product-card-plate"
        />
        <div className="product-card-body">
          <h3>{title}</h3>
          <p className="product-meta">{product.unitLabel}</p>
          {product.minNoticeDays > 0 && <p className="product-notice">{noticeLabel(product.minNoticeDays)}</p>}
          <IngredientTags items={ingredients} active={active} />
          {product.ratingCount > 0 && (
            <p className="card-rating"><Stars value={product.ratingAvg} size={13} /> {product.ratingAvg.toFixed(1)} <span className="muted">({product.ratingCount})</span></p>
          )}
        </div>
      </Link>
      <div className="product-card-foot">
        <span className="price">
          {from && <small className="price-from">from </small>}
          {formatPrice(price)}
        </span>
        {soldOut ? (
          <span className="sold-out">Out of stock today</span>
        ) : !quickOptions ? (
          // Items with options open the sheet so the customer can choose
          <button
            type="button"
            className={`btn btn-add${inCart ? ' is-in-cart' : ''}`}
            onClick={openSheet}
            aria-label={inCart ? `${title}: ${inCart} in cart, add another` : `Choose options for ${title}`}
          >
            {inCart
              ? <><Check size={17} strokeWidth={2.25} aria-hidden="true" />{inCart} in cart</>
              : <><Plus size={17} strokeWidth={2.25} aria-hidden="true" />Choose</>}
          </button>
        ) : inLine ? (
          <QuantityStepper
            value={inLine}
            max={Math.max(inLine, (canMake ?? 50) - (quantityOf(product._id) - inLine))}
            onChange={q => setQuantity(lineId, q)}
            label={title}
            small
          />
        ) : (
          <button type="button" className="btn btn-add" disabled={atLimit} onClick={addOne} aria-label={`Add ${title} to cart`}>
            <Plus size={17} strokeWidth={2.25} aria-hidden="true" />Add
          </button>
        )}
      </div>
    </article>
  )
}
