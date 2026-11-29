import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { ArrowRight, CalendarClock, Clock, MapPin, Phone, Store, Truck } from 'lucide-react'
import { getProducts } from '../api/client'
import { BAKERY } from '../config'
import { PHOTOS, PHOTO_ALT } from '../photos'
import Photo from '../components/Photo'
import ProductArt, { productPhoto } from '../components/ProductArt'
import { OptionButton } from '../components/ProductOptions'
import ProductCard from '../components/ProductCard'
import ProductSheet from '../components/ProductSheet'
import QuantityStepper from '../components/QuantityStepper'
import CakeMessage from '../components/CakeMessage'
import { SkeletonGrid } from '../components/Motion'
import { useAvailability, useMeta } from '../hooks/useBakeryData'
import { useProductSheet } from '../hooks/useProductSheet'
import { formatPrice } from '../utils'
import { priceFor } from '../pricing'

const TOWN = BAKERY.city.split(',')[0]
const HERO_LINES = ['Home bakery', `in ${TOWN}`]
const EASE_OUT = [0.23, 1, 0.32, 1]
const EASE_IN_OUT = [0.77, 0, 0.175, 1]

// Drawn bakes stand in for the photographs until the bakery adds its own
const art = category => <ProductArt product={{ category, name: category }} />

/* ---------- hero ---------- */

// The hero plays its entrance once per visit, not every time you come back to the home page
function useFirstVisit() {
  const [first] = useState(() => {
    try {
      const seen = sessionStorage.getItem('hero-seen')
      sessionStorage.setItem('hero-seen', '1')
      return !seen
    } catch {
      return true
    }
  })
  return first
}

function Hero({ onDesignCake }) {
  const reduce = useReducedMotion()
  const animate = useFirstVisit() && !reduce

  // Lead: the headline lines rise out of a mask, slightly overlapped.
  // Support: intro and buttons follow with smaller moves. The photo is revealed from the bottom at the same time.
  const line = i => animate
    ? { initial: { y: '105%' }, animate: { y: '0%' }, transition: { duration: 0.7, ease: EASE_OUT, delay: i * 0.09 } }
    : {}
  const support = (delay, distance) => animate
    ? { initial: { opacity: 0, y: distance }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: EASE_OUT, delay } }
    : {}

  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <motion.p className="hero-note" {...(animate ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.4, delay: 0.3 } } : {})}>
            {BAKERY.hours}
          </motion.p>
          <h1 aria-label={HERO_LINES.join(' ')}>
            {HERO_LINES.map((text, i) => (
              <span className="hero-line" key={text} aria-hidden="true">
                <motion.span {...line(i)}>{text}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="hero-intro" {...support(0.22, 10)}>
            Cakes, dream cakes, brownies, cookies and cupcakes, baked for your order in our home kitchen.
          </motion.p>
          <motion.div className="hero-actions" {...support(0.3, 8)}>
            <Link to="/menu" className="btn btn-primary btn-large">
              See the menu
              <ArrowRight className="btn-arrow" size={18} strokeWidth={2} aria-hidden="true" />
            </Link>
            <button type="button" className="btn btn-large" onClick={onDesignCake}>Design a cake</button>
          </motion.div>
        </div>

        <motion.figure
          className="hero-photo"
          {...(animate ? {
            initial: { clipPath: 'inset(100% 0% 0% 0%)' },
            animate: { clipPath: 'inset(0% 0% 0% 0%)' },
            transition: { duration: 1, ease: EASE_IN_OUT },
          } : {})}
        >
          {PHOTOS.hero ? (
            <motion.img
              src={PHOTOS.hero}
              alt={PHOTO_ALT.hero}
              fetchPriority="high"
              {...(animate ? { initial: { scale: 1.08 }, animate: { scale: 1 }, transition: { duration: 1.2, ease: EASE_OUT } } : {})}
            />
          ) : (
            <div className="counter-fallback" aria-hidden="true">
              {['Cakes', 'Brownies', 'Cookies', 'Cupcakes'].map(c => <ProductArt key={c} product={{ category: c, name: c }} eager />)}
            </div>
          )}
        </motion.figure>
      </div>
    </section>
  )
}

/* ---------- celebration cakes: type a message and see it on the cake ---------- */

const capitalise = text => (text ? text[0].toUpperCase() + text.slice(1) : '')

// One row per flavour, one column per cake (bento box, 1 kg…), from the menu itself.
// A cake with sizes shows its first size; the note below covers the bigger ones.
const columnLabel = c => (c.sizes?.length ? c.sizes[0].label : capitalise(c.unitLabel))

// "Also in 1.5 kg, 2 kg and 3 kg, priced by weight" when every size is the first one times its weight
function sizesNote(c) {
  if (!(c.sizes?.length > 1)) return null
  const [first, ...rest] = c.sizes
  const byWeight = rest.every(s => s.price === Math.round(first.price * (s.recipeScale || 1) / (first.recipeScale || 1)))
  const labels = rest.map(s => s.label)
  const list = labels.length > 1 ? `${labels.slice(0, -1).join(', ')} and ${labels.at(-1)}` : labels[0]
  const twice = rest.find(s => (s.recipeScale || 1) === 2 * (first.recipeScale || 1))
  if (!byWeight) return `Also in ${list}.`
  return `Also in ${list}, priced by weight${twice ? ` (${twice.label} costs twice the ${first.label} price)` : ''}.`
}

function CakePrices({ cakes }) {
  const longest = [...cakes].sort((a, b) => b.flavours.length - a.flavours.length)
  const flavours = [...new Set(longest.flatMap(c => c.flavours.map(f => f.label)))]
  const notes = cakes.map(sizesNote).filter(Boolean)
  return (
    <>
      <table className="cakes-prices">
        <caption className="sr-only">Cake prices by flavour and size</caption>
        <thead>
          <tr>
            <th scope="col">Flavour</th>
            {cakes.map(c => <th scope="col" key={c._id}>{columnLabel(c)}</th>)}
          </tr>
        </thead>
        <tbody>
          {flavours.map(label => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {cakes.map(c => (
                <td key={c._id}>
                  {c.flavours.some(f => f.label === label) ? formatPrice(priceFor(c, c.sizes?.[0]?.label, label)) : '–'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {notes.map(n => <p key={n} className="cakes-note">{n}</p>)}
    </>
  )
}

function CelebrationCakes({ cakes, meta, onDesign }) {
  const [message, setMessage] = useState('')
  const [candles, setCandles] = useState(0)
  const [chosenId, setChosenId] = useState(cakes[0]._id)
  const chosen = cakes.find(c => c._id === chosenId) || cakes[0]
  const max = meta?.messageMax || 40
  const notice = Math.max(0, ...cakes.map(c => c.minNoticeDays || 0))
  // Cakes with flavours share one price table; a cake with only sizes keeps its own list
  const tableCakes = cakes.filter(c => c.flavours?.length)

  return (
    <section className="cakes" id="cakes" aria-labelledby="cakes-title">
      <div className="container cakes-inner">
        <div className="cakes-head">
          <h2 id="cakes-title">Cakes for birthdays and anniversaries</h2>
          <p>
            Pick a size and flavour, then write a message for the top.
            {notice > 0 && ` Order ${notice === 1 ? 'a day' : `${notice} days`} ahead.`}
          </p>

          {tableCakes.length > 0 ? (
            <CakePrices cakes={tableCakes} />
          ) : chosen.sizes?.length > 0 && (
            <ul className="cakes-sizes" aria-label="Sizes and prices">
              {chosen.sizes.map(s => (
                <li key={s.label}><span>{s.label}</span><span>{formatPrice(s.price)}</span></li>
              ))}
            </ul>
          )}
        </div>

        <Photo
          className="cakes-photo"
          src={PHOTOS.cakes[0]}
          alt={PHOTO_ALT.cakes[0]}
          fallback={<ProductArt product={chosen} />}
        >
          <CakeMessage text={message} candles={candles} photo={Boolean(PHOTOS.cakes[0] || productPhoto(chosen))} />
        </Photo>

        <div className="cakes-actions">
          <div className="cakes-try">
            <label className="field">
              <span>Try a message</span>
              <input
                className="input"
                value={message}
                maxLength={max}
                placeholder="Happy Birthday Sana"
                onChange={e => setMessage(e.target.value)}
              />
            </label>
            <div className="field">
              <span className="field-label" id="candles-label">Candles</span>
              <QuantityStepper value={candles} onChange={setCandles} min={0} max={meta?.candlesMax || 20} label="candles" />
            </div>
          </div>

          {cakes.length > 1 && (
            <fieldset className="opt-group cakes-size">
              <legend>Size</legend>
              <div className="opt-row">
                {cakes.map(c => (
                  <OptionButton key={c._id} selected={c._id === chosen._id} onClick={() => setChosenId(c._id)} layoutGroup="home-cake-size">
                    <strong>{capitalise(c.unitLabel)}</strong>
                    <small>from {formatPrice(c.fromPrice ?? c.price)}</small>
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          )}

          <button type="button" className="btn btn-dark btn-large" onClick={() => onDesign(chosen, { message, candles })}>
            Design your cake
          </button>
        </div>
      </div>
    </section>
  )
}

/* ---------- how your order is made: steps change as you scroll ---------- */

function OrderChapters({ meta }) {
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] })

  const steps = useMemo(() => [
    { title: 'You order', body: 'Pick your bakes and the day you need them. Cakes need a day’s notice.', art: 'Cookies' },
    { title: 'We confirm', body: 'The baker checks your order against what’s in the kitchen and confirms it. Your order page updates straight away.', art: 'Brownies' },
    { title: 'We bake it', body: 'Your order is baked for you in a small batch, not taken off a shelf.', art: 'Cupcakes' },
    {
      title: 'Pickup or delivery',
      body: `Collect it from our kitchen, or have it delivered in your time slot${meta ? ` for ${formatPrice(meta.deliveryFee)}` : ''}. Pay by cash or UPI when you get it.`,
      art: 'Cakes',
    },
  ], [meta])

  useMotionValueEvent(scrollYProgress, 'change', v => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length * 0.999))))
  })

  return (
    <section className="chapters" id="how-we-bake" aria-labelledby="chapters-title">
      <div className="chapters-track" ref={trackRef}>
        <div className="container chapters-sticky">
          <div className="chapters-copy">
            <h2 id="chapters-title">How your order is made</h2>
            <ol className="chapter-list">
              {steps.map((s, i) => (
                <li key={s.title} className={`chapter${i === active ? ' is-active' : ''}`} aria-current={i === active ? 'step' : undefined}>
                  <span className="chapter-number" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <div className="chapter-body">
                    <div>
                      <p>{s.body}</p>
                      <Photo className="chapter-inline-photo" src={PHOTOS.process[i]} alt={PHOTO_ALT.process[i]} fallback={art(s.art)} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="chapters-photos" aria-hidden="true">
            {steps.map((s, i) => (
              <Photo
                key={s.title}
                className={`chapter-photo${i === active ? ' is-active' : ''}`}
                src={PHOTOS.process[i]}
                alt=""
                fallback={art(s.art)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- pickup and delivery ---------- */

function Visit({ meta }) {
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BAKERY.landmark)}`
  const phone = BAKERY.phone.replace(/\s/g, '')
  return (
    <section className="container section" id="visit" aria-labelledby="visit-title">
      <h2 id="visit-title">Pickup and delivery</h2>
      <a className="visit-place" href={mapUrl} target="_blank" rel="noreferrer">
        <MapPin className="visit-place-pin" size={40} strokeWidth={1.25} aria-hidden="true" />
        <span>{BAKERY.landmark}</span>
      </a>
      <div className="visit-grid">
        <div className="visit-panel">
          <div className="visit-cols">
            <div className="visit-item">
              <Store className="visit-icon" size={22} strokeWidth={1.5} aria-hidden="true" />
              <h3>Pickup</h3>
              <p>{BAKERY.pickupAddress}. Free.</p>
            </div>
            <div className="visit-item">
              <Truck className="visit-icon" size={22} strokeWidth={1.5} aria-hidden="true" />
              <h3>Delivery</h3>
              <p>Anywhere in {TOWN}{meta ? ` for ${formatPrice(meta.deliveryFee)}` : ''}.</p>
            </div>
            <div className="visit-item">
              <CalendarClock className="visit-icon" size={22} strokeWidth={1.5} aria-hidden="true" />
              <h3>Time slots</h3>
              <ul className="visit-slots">
                {(meta?.slots?.later || []).map(s => <li key={s.id}>{s.label}</li>)}
              </ul>
            </div>
            <div className="visit-item">
              <Clock className="visit-icon" size={22} strokeWidth={1.5} aria-hidden="true" />
              <h3>Orders</h3>
              <p>{BAKERY.hours}</p>
            </div>
          </div>
          <div className="visit-actions">
            <a className="btn" href={`tel:${phone}`}><Phone size={18} strokeWidth={1.75} aria-hidden="true" />Call {BAKERY.phone}</a>
          </div>
        </div>
        <Photo className="visit-photo" src={PHOTOS.visit} alt={PHOTO_ALT.visit} fallback={art('Cakes')} />
      </div>
    </section>
  )
}

/* ---------- page ---------- */

export default function Home() {
  const [products, setProducts] = useState(null)
  const [error, setError] = useState(false)
  const availability = useAvailability()
  const meta = useMeta()
  const sheet = useProductSheet(products)

  useEffect(() => {
    getProducts().then(setProducts).catch(() => setError(true))
  }, [])

  // One row of bakes: those with real photos first, then the owner's featured picks
  const featured = useMemo(() => {
    if (!products) return null
    const score = p => (productPhoto(p) ? 2 : 0) + (p.isFeatured ? 1 : 0)
    return [...products].sort((a, b) => score(b) - score(a)).slice(0, 4)
  }, [products])
  const cakes = useMemo(() => products?.filter(p => p.customizable && p.category === 'Cakes') || [], [products])

  return (
    <>
      <Hero onDesignCake={() => document.getElementById(cakes.length ? 'cakes' : 'counter-title')?.scrollIntoView({ behavior: 'smooth' })} />

      <section className="container section" aria-labelledby="counter-title">
        <div className="section-head">
          <h2 id="counter-title">From the counter</h2>
          <div className="section-head-side">
            <p>Most bakes are ready the same day.</p>
            <Link to="/menu" className="text-link arrow-link">Full menu<ArrowRight size={17} strokeWidth={2} aria-hidden="true" /></Link>
          </div>
        </div>
        {error && <p className="notice notice-bad">The menu could not be loaded. Refresh the page to try again.</p>}
        {!featured && !error && <SkeletonGrid count={4} />}
        {featured && (
          <div className="product-grid">
            {featured.map(p => (
              <ProductCard key={p._id} product={p} availability={availability} onOpen={sheet.open} />
            ))}
          </div>
        )}
      </section>

      {cakes.length > 0 && <CelebrationCakes cakes={cakes} meta={meta} onDesign={(cake, opts) => sheet.open(cake, opts)} />}

      <OrderChapters meta={meta} />

      <Visit meta={meta} />

      <ProductSheet product={sheet.selected} initialOptions={sheet.initialOptions} onClose={sheet.close} />
    </>
  )
}
