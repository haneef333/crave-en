import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence, motion, useAnimationFrame, useMotionValue,
  useReducedMotion, useScroll, useTransform,
} from 'motion/react'
import { ArrowLeft, ArrowRight, CalendarClock, ChevronLeft, ChevronRight, Clock, MapPin, MessageCircle, Pause, Phone, Play, Store, Truck } from 'lucide-react'
import { getProducts, getReviews } from '../api/client'
import { BAKERY } from '../config'
import { KITCHEN, PHOTOS, PHOTO_ALT } from '../photos'
import Photo from '../components/Photo'
import ProductArt, { productPhoto } from '../components/ProductArt'
import { OptionButton } from '../components/ProductOptions'
import ProductCard from '../components/ProductCard'
import ProductSheet from '../components/ProductSheet'
import QuantityStepper from '../components/QuantityStepper'
import CakeMessage from '../components/CakeMessage'
import { menuEntries } from '../menuCards'
import Plate from '../components/Plate'
import ScrollWord from '../components/ScrollWord'
import { ArchStrip, PhotoWall } from '../components/Marquee'
import { IngredientTags, ingredientsFor } from '../components/Ingredients'
import { Stars } from '../components/Stars'
import { SkeletonGrid } from '../components/Motion'
import { useAvailability, useMeta } from '../hooks/useBakeryData'
import { useProductSheet } from '../hooks/useProductSheet'
import { formatPrice } from '../utils'
import { priceFor } from '../pricing'

const TOWN = BAKERY.city.split(',')[0]
const SLIDE_MS = 4800

// The hero shows one bake at a time and moves on by itself.
// `word` is the big word behind the plate; `line` is said underneath.
const SLIDES = [
  { slug: 'brownies', word: 'Brownies', category: 'Brownies', line: 'Fudgy squares in Nutella, walnut, chocolate chip and Biscoff.' },
  { slug: 'bento-cake', word: 'Bento', category: 'Cakes', line: 'A mini cake in its own box, with your message on top.' },
  { slug: 'dream-cake', word: 'Dream cake', category: 'Dream Cake', line: 'Sponge, cream and a chocolate top, in a tin. Eat it with a spoon.' },
  { slug: 'cookies', word: 'Cookies', category: 'Cookies', line: 'Chocolate chip, red velvet and double chocolate.' },
  { slug: 'cheesecake', word: 'Cheesecake', category: 'Cakes', line: 'Mixed berry or Biscoff, on a biscuit base.' },
  { slug: 'cake', word: 'Cakes', category: 'Cakes', line: 'Birthday cakes from 1 kg to 3 kg, priced by weight.' },
]


// Drawn bakes stand in for the photographs until the bakery adds its own
const art = category => <ProductArt product={{ category, name: category }} />

/* ---------- top of the page: the slogan, with the bakes sliding past under it ---------- */

// One letter of the slogan. Scrolling down sends the letters flying up and
// apart, behind the photos that rise over them.
function TitleLetter({ char, index, count, line, progress }) {
  const side = index - (count - 1) / 2
  const x = useTransform(progress, v => `${side * v * 38}%`)
  const y = useTransform(progress, v => `${-v * (90 + Math.abs(side) * 14) - line * v * 40}%`)
  const rotate = useTransform(progress, v => side * v * 6)
  const opacity = useTransform(progress, [0, 0.5, 0.85], [1, 1, 0])
  return (
    <motion.span className="intro-letter" style={{ x, y, rotate, opacity }}>
      <motion.span
        className="intro-letter-in"
        initial={{ y: '105%' }}
        animate={{ y: '0%', transition: { duration: 0.7, ease: [0.23, 1, 0.32, 1], delay: 0.05 + line * 0.12 + index * 0.025 } }}
      >
        {char === ' ' ? '\u00a0' : char}
      </motion.span>
    </motion.span>
  )
}

// A short line split into two for a big heading
function twoLines(text) {
  const words = text.split(' ')
  const half = Math.ceil(words.length / 2)
  return [words.slice(0, half).join(' '), words.slice(half).join(' ')].filter(Boolean)
}

// `stack`: on phones, one word per line instead, so the letters can be bigger
function BigTitle({ id, as: Tag, className, text, progress, stack = false }) {
  const longest = lines => Math.max(...lines.map(l => l.length))
  const draw = (lines, cls) => (
    <span className={cls} style={{ '--chars': longest(lines) }} aria-hidden="true">
      {lines.map((line, li) => (
        <span key={li} className="intro-line">
          {[...line].map((c, i) => <TitleLetter key={i} char={c} index={i} count={line.length} line={li} progress={progress} />)}
        </span>
      ))}
    </span>
  )
  return (
    <Tag id={id} className={`${className}${stack ? ' has-stack' : ''}`}>
      <span className="sr-only">{text}</span>
      {draw(twoLines(text), 'title-wide')}
      {stack && draw(text.split(' '), 'title-stack')}
    </Tag>
  )
}

// The opening screen: the slogan in white over the bakes, the nav floating on top
function Cover() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const still = useMotionValue(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const progress = reduce ? still : scrollYProgress
  const mediaY = useTransform(progress, [0, 1], ['0%', '16%'])
  return (
    <section className="cover" ref={ref} aria-labelledby="cover-title">
      <motion.div className="cover-media" style={reduce ? undefined : { y: mediaY }} aria-hidden="true">
        {PHOTOS.cover
          ? <img className="cover-photo" src={PHOTOS.cover} alt="" fetchPriority="high" />
          : <PhotoWall photos={KITCHEN} />}
      </motion.div>
      <div className="cover-shade" aria-hidden="true" />
      <div className="cover-inner">
        <BigTitle id="cover-title" as="h1" className="cover-title" text={BAKERY.slogan} progress={progress} stack />
      </div>
      <Link to="/menu" className="cover-sticker"><span>Order now</span></Link>
    </section>
  )
}

function Intro() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const still = useMotionValue(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const progress = reduce ? still : scrollYProgress
  const stripY = useTransform(progress, [0, 1], ['0px', '-140px'])
  return (
    <section className="intro" ref={ref} aria-labelledby="intro-title">
      <BigTitle id="intro-title" as="h2" className="intro-title" text={`Baked to order in ${TOWN}`} progress={progress} />
      <motion.div className="intro-strip" style={reduce ? undefined : { y: stripY }}>
        <ArchStrip photos={KITCHEN} />
      </motion.div>
      <div className="container intro-foot">
        <p>Cakes, brownies, cookies and cheesecakes from our home kitchen. Pickup or delivery, pay by cash or UPI.</p>
        <div className="button-row">
          <Link to="/menu" className="btn btn-primary btn-large">Order now</Link>
          <a href="#cakes" className="btn btn-large">Design a cake</a>
        </div>
      </div>
    </section>
  )
}

/* ---------- today's bakes: one at a time, moving on by itself ---------- */

// One letter of the big word. As you scroll away from the hero the letters
// fly apart, left half to the left and right half to the right.
function FlyingLetter({ char, index, count, progress }) {
  const centre = (count - 1) / 2
  const side = index - centre
  const x = useTransform(progress, v => `${side * v * 60}%`)
  const y = useTransform(progress, v => `${-Math.abs(side) * v * 22 - v * 30}%`)
  const rotate = useTransform(progress, v => side * v * 9)
  const opacity = useTransform(progress, [0, 0.55, 0.9], [1, 0.9, 0])
  return (
    <motion.span className="hero-letter" style={{ x, y, rotate, opacity }}>
      <motion.span
        className="hero-letter-in"
        initial={{ y: '110%' }}
        animate={{ y: '0%', transition: { duration: 0.55, ease: [0.23, 1, 0.32, 1], delay: index * 0.035 } }}
        exit={{ y: '-110%', transition: { duration: 0.32, ease: [0.55, 0, 1, 0.45], delay: index * 0.02 } }}
      >
        {char === ' ' ? '\u00a0' : char}
      </motion.span>
    </motion.span>
  )
}

function HeroWord({ word, progress }) {
  const chars = [...word]
  return (
    <div className="hero-word" style={{ '--len': chars.length }} aria-hidden="true">
      <AnimatePresence mode="popLayout">
        <motion.span className="hero-word-row" key={word}>
          {chars.map((c, i) => <FlyingLetter key={i} char={c} index={i} count={chars.length} progress={progress} />)}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

function Hero({ products, onOpen }) {
  const reduce = useReducedMotion()
  const heroRef = useRef(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [holding, setHolding] = useState(false)
  const progress = useMotionValue(0)
  const still = useMotionValue(0)
  const fill = useTransform(progress, v => `scaleX(${v})`)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const plateY = useTransform(scrollYProgress, [0, 1], ['0%', '26%'])
  const plateScale = useTransform(scrollYProgress, [0, 1], [1, 1.12])

  const slides = useMemo(() => SLIDES.map(s => ({
    ...s,
    product: products?.find(p => p.slug === s.slug) || { _id: s.slug, slug: s.slug, name: s.word, category: s.category },
  })), [products])
  const slide = slides[index]
  const running = !paused && !holding && !reduce

  const go = useCallback(next => {
    progress.set(0)
    setIndex((next + slides.length) % slides.length)
  }, [progress, slides.length])

  // The timer runs on animation frames, so pausing and carrying on keeps its place
  useAnimationFrame((_, delta) => {
    if (!running) return
    const next = progress.get() + delta / SLIDE_MS
    if (next >= 1) go(index + 1)
    else progress.set(next)
  })

  const price = slide.product.fromPrice ?? slide.product.price
  const ingredients = ingredientsFor(slide.product)

  return (
    <section
      className="hero"
      ref={heroRef}
      aria-labelledby="today-title"
      aria-roledescription="carousel"
    >
      <div className="hero-stage">
        <HeroWord word={slide.word} progress={reduce ? still : scrollYProgress} />
        <motion.div className="hero-plate-wrap" style={reduce ? undefined : { y: plateY, scale: plateScale }}>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={slide.slug}
              className="hero-plate-motion"
              initial={{ opacity: 0, x: '35%', rotate: 50, scale: 0.82 }}
              animate={{ opacity: 1, x: '0%', rotate: 0, scale: 1, transition: { type: 'spring', stiffness: 90, damping: 18 } }}
              exit={{ opacity: 0, x: '-35%', rotate: -50, scale: 0.82, transition: { duration: 0.45, ease: [0.55, 0, 1, 0.45] } }}
              onPointerEnter={() => setHolding(true)}
              onPointerLeave={() => setHolding(false)}
            >
              <Plate product={slide.product} ingredients={ingredients} active insideToggle insideButton={false} className="hero-plate" eager burstSize={20} />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="container hero-bar">
        <div className="hero-intro">
          <h2 id="today-title">Fresh from our kitchen</h2>
          <p>Everything is baked for your order in small batches. {BAKERY.hours}.</p>
          <Link to="/menu" className="btn btn-ghost-light">See the whole menu</Link>
        </div>

        <div
          className="hero-slide"
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${slides.length}: ${slide.product.name}`}
          aria-live={running ? 'off' : 'polite'}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            >
              <p className="hero-slide-name">{slide.product.name}</p>
              <p className="hero-slide-line">{slide.line}</p>
              <div className="hero-slide-buy">
                {price != null && <span className="hero-slide-price">from {formatPrice(price)}</span>}
                <button type="button" className="btn btn-primary" onClick={() => onOpen(slide.product)} disabled={!products}>
                  Order {slide.word.toLowerCase()}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div
          className="hero-controls"
          onFocus={() => setHolding(true)}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHolding(false) }}
        >
          <div className="hero-buttons">
            <button type="button" className="round-button" onClick={() => go(index - 1)} aria-label="Previous bake">
              <ChevronLeft size={22} strokeWidth={2} aria-hidden="true" />
            </button>
            {!reduce && (
              <button type="button" className="round-button" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play' : 'Pause'} aria-pressed={paused}>
                {paused ? <Play size={18} strokeWidth={2} aria-hidden="true" /> : <Pause size={18} strokeWidth={2} aria-hidden="true" />}
              </button>
            )}
            <button type="button" className="round-button" onClick={() => go(index + 1)} aria-label="Next bake">
              <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
          <ol className="hero-steps">
            {slides.map((s, i) => (
              <li key={s.slug}>
                <button
                  type="button"
                  className={`hero-step${i === index ? ' is-current' : ''}`}
                  onClick={() => go(i)}
                  aria-label={`Show ${s.product.name}`}
                  aria-current={i === index ? 'true' : undefined}
                >
                  <span className="hero-step-bar">
                    <motion.span className="hero-step-fill" style={i === index ? { transform: reduce ? 'scaleX(1)' : fill } : { transform: i < index ? 'scaleX(1)' : 'scaleX(0)' }} />
                  </span>
                  <span className="hero-step-name">{s.word}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------- celebrate with cake (butter layer) ---------- */

const capitalise = text => (text ? text[0].toUpperCase() + text.slice(1) : '')

// "Also in 1.5 kg, 2 kg and 3 kg, priced by weight" when every size is the first one times its weight
function sizesNote(c) {
  if (!(c.sizes?.length > 1)) return null
  const [first, ...rest] = c.sizes
  const byWeight = rest.every(s => s.price === Math.round(first.price * (s.recipeScale || 1) / (first.recipeScale || 1)))
  const labels = rest.map(s => s.label)
  const list = labels.length > 1 ? `${labels.slice(0, -1).join(', ')} and ${labels.at(-1)}` : labels[0]
  const twice = rest.find(s => (s.recipeScale || 1) === 2 * (first.recipeScale || 1))
  if (!byWeight) return `Also in ${list}.`
  return `Prices are for ${first.label}. Also in ${list}, priced by weight${twice ? ` (${twice.label} costs twice as much)` : ''}.`
}

function CelebrationCakes({ cakes, meta, onDesign }) {
  const [message, setMessage] = useState('')
  const [candles, setCandles] = useState(0)
  const [chosenId, setChosenId] = useState(cakes[0]._id)
  const chosen = cakes.find(c => c._id === chosenId) || cakes[0]
  const [flavour, setFlavour] = useState(chosen.flavours?.[0]?.label || '')
  const max = meta?.messageMax || 40
  const notice = chosen.minNoticeDays || 0
  const flavours = chosen.flavours || []
  const activeFlavour = flavours.some(f => f.label === flavour) ? flavour : flavours[0]?.label
  const firstSize = chosen.sizes?.[0]?.label
  const note = sizesNote(chosen)
  const photo = PHOTOS.cakes[0] ? { src: PHOTOS.cakes[0], alt: PHOTO_ALT.cakes[0] } : null

  return (
    <section className="celebrate" id="cakes" aria-labelledby="cakes-title">
      <ScrollWord text="Celebrate" from="10%" to="-34%" />
      <div className="container celebrate-inner">
        <div className="celebrate-copy">
          <h2 id="cakes-title">Celebrate with cake</h2>
          <p className="celebrate-lead">
            Birthdays, anniversaries, a new job. Pick a cake and a flavour, then write what goes on top.
            {notice > 0 && ` Order ${notice === 1 ? 'a day' : `${notice} days`} ahead.`}
          </p>

          {cakes.length > 1 && (
            <fieldset className="opt-group celebrate-sizes">
              <legend>Cake</legend>
              <div className="opt-row">
                {cakes.map(c => (
                  <OptionButton key={c._id} selected={c._id === chosen._id} onClick={() => setChosenId(c._id)} layoutGroup="home-cake-size">
                    <strong>{c.name}</strong>
                    <small>{capitalise(c.unitLabel)}, from {formatPrice(c.fromPrice ?? c.price)}</small>
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          )}

          {flavours.length > 0 && (
            <fieldset className="opt-group">
              <legend>Flavour</legend>
              <div className="flavour-grid">
                {flavours.map(f => (
                  <button
                    key={f.label}
                    type="button"
                    className={`flavour-pill${f.label === activeFlavour ? ' is-selected' : ''}`}
                    aria-pressed={f.label === activeFlavour}
                    onClick={() => setFlavour(f.label)}
                  >
                    <span>{f.label}</span>
                    <span className="flavour-price">{formatPrice(priceFor(chosen, firstSize, f.label))}</span>
                  </button>
                ))}
              </div>
              {note && <p className="celebrate-note">{note}</p>}
            </fieldset>
          )}

          <div className="celebrate-try">
            <label className="field">
              <span>Message on the cake</span>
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

          <button type="button" className="btn btn-primary btn-large" onClick={() => onDesign(chosen, { message, candles, flavour: activeFlavour })}>
            Design your cake
          </button>
        </div>

        <div className="celebrate-plate-wrap">
          <Plate
            product={chosen}
            photo={photo}
            ingredients={ingredientsFor(chosen, activeFlavour)}
            active
            className="celebrate-plate"
            burstSize={17}
          >
            <CakeMessage text={message} candles={candles} photo={Boolean(photo || productPhoto(chosen))} />
          </Plate>
          <IngredientTags items={ingredientsFor(chosen, activeFlavour)} active />
        </div>
      </div>
    </section>
  )
}

/* ---------- how your order is made: the steps slide sideways as you scroll ---------- */

function OrderSteps({ meta }) {
  const reduce = useReducedMotion()
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const [distance, setDistance] = useState(0)
  const [pinned, setPinned] = useState(false)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])

  const steps = useMemo(() => [
    { title: 'You order', body: 'Pick your bakes and the day you need them. Cakes need a day’s notice.' },
    { title: 'We confirm', body: 'The baker checks your order against what’s in the kitchen and confirms it. Your order page updates straight away.' },
    { title: 'We bake it', body: 'Your order is baked for you in a small batch, not taken off a shelf.' },
    {
      title: 'Pickup or delivery',
      body: `Collect it from our kitchen, or have it delivered in your time slot${meta ? ` for ${formatPrice(meta.deliveryFee)}` : ''}. Pay by cash or UPI when you get it.`,
    },
  ], [meta])

  // Only wide screens pin the section and slide the row; phones swipe it instead
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 961px)')
    const measure = () => {
      const on = mq.matches && !reduce
      setPinned(on)
      if (on && trackRef.current) setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth))
    }
    measure()
    window.addEventListener('resize', measure)
    mq.addEventListener('change', measure)
    return () => { window.removeEventListener('resize', measure); mq.removeEventListener('change', measure) }
  }, [reduce])

  return (
    <section
      ref={sectionRef}
      className={`steps${pinned ? ' is-pinned' : ''}`}
      id="how-we-bake"
      aria-labelledby="steps-title"
      style={pinned ? { height: `calc(100svh + ${distance}px)` } : undefined}
    >
      <div className="steps-sticky">
        <motion.ol ref={trackRef} className="steps-track" style={pinned ? { x } : undefined}>
          <li className="steps-intro">
            <h2 id="steps-title">How your order is made</h2>
            <p>From your phone to your table in four steps.</p>
          </li>
          {steps.map((s, i) => (
            <li key={s.title} className="step-card">
              <div className="step-photo">
                <Photo src={PHOTOS.process[i]} alt={PHOTO_ALT.process[i]} fallback={art('Cakes')} />
                <span className="step-number" aria-hidden="true">{i + 1}</span>
              </div>
              <h3><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </motion.ol>
      </div>
    </section>
  )
}

/* ---------- what customers say: real reviews only, hidden until there are a few ---------- */

const shortName = name => {
  const [first, last] = (name || '').trim().split(/\s+/)
  return last ? `${first} ${last[0]}.` : first || 'A customer'
}

function CustomerWords({ products }) {
  const [reviews, setReviews] = useState([])
  useEffect(() => {
    if (!products?.length) return
    let live = true
    Promise.all(products.map(p => getReviews(p._id).then(list => list.map(r => ({ ...r, productName: p.name }))).catch(() => [])))
      .then(lists => {
        if (!live) return
        const good = lists.flat().filter(r => r.rating >= 4 && r.comment?.trim().length > 8)
        setReviews(good.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 12))
      })
    return () => { live = false }
  }, [products])

  if (reviews.length < 3) return null
  return <WordsRail reviews={reviews} />
}

// Big quote cards in a row you can swipe, or move with the arrows
function WordsRail({ reviews }) {
  const trackRef = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const update = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }, [])
  useEffect(() => { update() }, [reviews, update])
  const move = dir => {
    const el = trackRef.current
    const card = el?.querySelector('.word-card')
    if (!el || !card) return
    el.scrollBy({ left: dir * (card.offsetWidth + 32), behavior: 'smooth' })
  }
  return (
    <section className="words" aria-labelledby="words-title">
      <div className="container words-head">
        <h2 id="words-title">What people say</h2>
        <div className="words-arrows">
          <button type="button" className="arrow-button" onClick={() => move(-1)} disabled={edge.start} aria-label="Previous reviews">
            <ArrowLeft size={22} strokeWidth={2.25} aria-hidden="true" />
          </button>
          <button type="button" className="arrow-button" onClick={() => move(1)} disabled={edge.end} aria-label="More reviews">
            <ArrowRight size={22} strokeWidth={2.25} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul className="words-track" ref={trackRef} onScroll={update}>
        {reviews.map((r, i) => (
          <li key={r._id} className={`word-card${i % 2 ? ' is-caramel' : ''}`}>
            <svg className="word-quote" viewBox="0 0 56 40" aria-hidden="true" focusable="false">
              <path d="M24 0C10 3 1 13 1 26c0 8 5 14 12 14 6 0 11-5 11-11s-4-10-10-11c1-6 5-10 12-12ZM55 0C41 3 32 13 32 26c0 8 5 14 12 14 6 0 11-5 11-11s-4-10-10-11c1-6 5-10 12-12Z" fill="currentColor" />
            </svg>
            <blockquote>{r.comment}</blockquote>
            <p className="word-by"><Stars value={r.rating} size={15} /> {shortName(r.userName)}, on {r.productName}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- pickup and delivery ---------- */

function Visit({ meta }) {
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BAKERY.landmark)}`
  const phone = BAKERY.phone.replace(/\s/g, '')
  const whatsapp = `https://wa.me/${phone.replace(/\D/g, '')}`
  const slots = meta?.slots?.later || []
  const placeName = BAKERY.landmark.split(',')[0]
  return (
    <section className="visit" id="visit" aria-labelledby="visit-title">
      <div className="container">
        <h2 id="visit-title" className="visit-statement">
          Pick it up near
          <span className="inline-plate" aria-hidden="true"><img src={PHOTOS.process[3] || PHOTOS.hero} alt="" loading="lazy" /></span>
          {placeName}, or we bring it
          <span className="inline-plate" aria-hidden="true"><img src={PHOTOS.visit || PHOTOS.hero} alt="" loading="lazy" /></span>
          anywhere in {TOWN}.
        </h2>

        <ul className="visit-tiles">
          <li className="visit-tile">
            <Store className="visit-icon" size={26} strokeWidth={1.75} aria-hidden="true" />
            <strong>Free</strong>
            <h3>Pickup</h3>
            <p>{BAKERY.pickupAddress}.</p>
          </li>
          <li className="visit-tile">
            <Truck className="visit-icon" size={26} strokeWidth={1.75} aria-hidden="true" />
            <strong>{meta ? formatPrice(meta.deliveryFee) : 'Delivery'}</strong>
            <h3>Delivery</h3>
            <p>Anywhere in {TOWN}, in the time slot you pick.</p>
          </li>
          <li className="visit-tile">
            <CalendarClock className="visit-icon" size={26} strokeWidth={1.75} aria-hidden="true" />
            <strong>{slots.length || 3} slots</strong>
            <h3>Time slots</h3>
            <ul className="visit-slots">
              {slots.map(s => <li key={s.id}>{s.label}</li>)}
            </ul>
          </li>
          <li className="visit-tile">
            <Clock className="visit-icon" size={26} strokeWidth={1.75} aria-hidden="true" />
            <strong>Every day</strong>
            <h3>Orders</h3>
            <p>{BAKERY.hours}.</p>
          </li>
        </ul>

        <div className="visit-actions">
          <a className="btn btn-primary btn-large" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={19} strokeWidth={2} aria-hidden="true" />WhatsApp us</a>
          <a className="btn btn-large" href={`tel:${phone}`}><Phone size={18} strokeWidth={2} aria-hidden="true" />Call {BAKERY.phone}</a>
          <a className="btn btn-large" href={mapUrl} target="_blank" rel="noreferrer"><MapPin size={18} strokeWidth={2} aria-hidden="true" />Directions</a>
        </div>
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

  // The counter: bakes with real photos first, then the owner's featured picks.
  // Items shown per flavour take turns, so six cards show six different bakes.
  const counter = useMemo(() => {
    if (!products) return null
    const score = p => (productPhoto(p) ? 2 : 0) + (p.isFeatured ? 1 : 0)
    const sorted = [...products].sort((a, b) => score(b) - score(a))
    const groups = sorted.map(p => menuEntries([p]))
    const out = []
    for (let round = 0; out.length < 6 && groups.some(g => g[round]); round++) {
      for (const g of groups) if (g[round] && out.length < 6) out.push(g[round])
    }
    return out
  }, [products])
  const cakes = useMemo(() => products?.filter(p => p.customizable && p.category === 'Cakes') || [], [products])

  return (
    <>
      <Cover />

      <Intro />

      <Hero products={products} onOpen={p => sheet.open(p)} />

      <section className="counter" aria-labelledby="counter-title">
        <ScrollWord text="Baked to order" />
        <div className="container counter-inner">
          <div className="section-head">
            <h2 id="counter-title">On the counter</h2>
            <div className="section-head-side">
              <p>See what goes into each bake. Most are ready the same day.</p>
              <Link to="/menu" className="text-link arrow-link">Full menu<ArrowRight size={17} strokeWidth={2} aria-hidden="true" /></Link>
            </div>
          </div>
          {error && <p className="notice notice-bad">The menu could not be loaded. Refresh the page to try again.</p>}
          {!counter && !error && <SkeletonGrid count={6} />}
          {counter && (
            <div className="product-grid counter-grid">
              {counter.map(({ key, product: p, ...flavourCard }) => (
                <ProductCard key={key} product={p} availability={availability} onOpen={sheet.open} {...flavourCard} />
              ))}
            </div>
          )}
        </div>
      </section>

      {cakes.length > 0 && <CelebrationCakes cakes={cakes} meta={meta} onDesign={(cake, opts) => sheet.open(cake, opts)} />}

      <OrderSteps meta={meta} />

      <CustomerWords products={products} />

      <Visit meta={meta} />

      <ProductSheet product={sheet.selected} initialOptions={sheet.initialOptions} onClose={sheet.close} />
    </>
  )
}
