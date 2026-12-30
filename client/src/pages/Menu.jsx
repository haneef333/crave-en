import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Search, X } from 'lucide-react'
import { errorMessage, getProducts } from '../api/client'
import ProductCard from '../components/ProductCard'
import ProductSheet from '../components/ProductSheet'
import { SkeletonGrid } from '../components/Motion'
import ScrollWord from '../components/ScrollWord'
import { Ribbon } from '../components/Marquee'
import { useAvailability, useMeta } from '../hooks/useBakeryData'
import { useProductSheet } from '../hooks/useProductSheet'
import { flavourCards, menuEntries } from '../menuCards'

// A word for each kind of bake, set huge behind its section
const SECTION_WORDS = { Cakes: 'Celebrate', Brownies: 'Fudgy', Cookies: 'Chewy', Cupcakes: 'Frosted', 'Dream Cake': 'Spoonable' }

// One card per item, or per flavour for items with flavour photos. A search for a
// flavour ("walnut") keeps just the cards that name it.
function cardsFor(items, q) {
  const entries = menuEntries(items)
  if (!q) return entries
  return entries.filter(e => {
    if (!e.flavour) return true
    const named = entries.filter(x => x.product === e.product && x.name.toLowerCase().includes(q))
    return !named.length || named.includes(e)
  })
}

export default function Menu() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || ''
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const meta = useMeta()
  const availability = useAvailability()
  const sheet = useProductSheet(products)
  const searchRef = useRef(null)
  const { hash } = useLocation()
  // The search icon in the nav comes here as /menu#search
  useEffect(() => { if (hash === '#search') searchRef.current?.focus({ preventScroll: true }) }, [hash])

  // The menu is small, so load it once and filter in the browser.
  // That's what lets cards slide into place when you switch category.
  useEffect(() => {
    getProducts().then(setProducts).catch(err => setError(errorMessage(err)))
  }, [])

  const visible = useMemo(() => {
    if (!products) return null
    const q = query.trim().toLowerCase()
    // Categories in the bakery's order (cakes first), cheapest first within each
    const order = meta?.categories || []
    const rank = c => (order.includes(c) ? order.indexOf(c) : order.length)
    return products
      .filter(p => {
        if (category && p.category !== category) return false
        if (!q) return true
        return [p.name, p.description, ...(p.tags || [])].some(t => t?.toLowerCase().includes(q))
      })
      .sort((a, b) => rank(a.category) - rank(b.category) || (a.fromPrice ?? a.price) - (b.fromPrice ?? b.price))
  }, [products, category, query, meta])

  // "Everything" shows a section per category; a chosen category or a search shows one grid
  const sections = useMemo(() => {
    if (!visible?.length) return null
    const q = query.trim().toLowerCase()
    if (category || q) return [{ name: null, items: visible, cards: cardsFor(visible, q) }]
    const out = []
    for (const p of visible) {
      const last = out[out.length - 1]
      if (last?.name === p.category) last.items.push(p)
      else out.push({ name: p.category, items: [p] })
    }
    return out.map(s => ({ ...s, cards: cardsFor(s.items, '') }))
  }, [visible, category, query])

  // Chips only for kinds of bake that are on the menu right now
  const categories = useMemo(() => {
    const all = meta?.categories || []
    return products ? all.filter(c => products.some(p => p.category === c)) : all
  }, [meta, products])

  function chooseCategory(c) {
    const next = new URLSearchParams(params)
    if (c) next.set('category', c)
    else next.delete('category')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="page menu-page">
      <div className="container">
      <div className="page-head menu-head">
        <h1>The menu</h1>
        <div className="search" id="search">
          <Search className="search-icon" size={19} strokeWidth={1.75} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            className="input search-input"
            placeholder="Search cakes, brownies, cookies…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label="Search the menu"
            autoComplete="off"
            enterKeyHint="search"
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      </div>
      <Ribbon words={['Order a day ahead for cakes', 'Brownies, cookies and bowl cakes the same day', 'Pickup or delivery', 'Pay by cash or UPI']} className="ribbon-thin" speed={52} />
      <div className="container">
      <div className="chips" role="tablist" aria-label="Categories">
        {['', ...categories].map(c => {
          const active = category === c
          return (
            <button
              key={c || 'all'}
              type="button"
              role="tab"
              aria-selected={active}
              className={`chip${active ? ' is-active' : ''}`}
              onClick={() => chooseCategory(c)}
            >
              {active && (
                <motion.span layoutId="chip-pill" className="chip-pill" transition={{ type: 'spring', duration: 0.35, bounce: 0 }} />
              )}
              <span className="chip-label">{c || 'Everything'}</span>
            </button>
          )
        })}
      </div>

      {error && <p className="notice notice-bad">{error}</p>}
      {!visible && !error && <SkeletonGrid />}

      <AnimatePresence>
        {visible && visible.length === 0 && (
          <motion.div className="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p>Nothing matches {query ? `“${query}”` : 'this category'} right now.</p>
            <button type="button" className="btn btn-ghost" onClick={() => { setQuery(''); chooseCategory('') }}>
              Show everything
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {sections?.map(section => (
        <section
          key={section.name || 'results'}
          className={section.name ? 'menu-section' : undefined}
          aria-labelledby={section.name ? `menu-${section.name}` : undefined}
        >
          {section.name && <ScrollWord text={SECTION_WORDS[section.name] || section.name} from="18%" to="-30%" className="menu-word" />}
          {section.name && <h2 id={`menu-${section.name}`} className="menu-section-title">{section.name}</h2>}
          <motion.div className="product-grid" layout>
            <AnimatePresence mode="popLayout">
              {section.cards.map(({ key, product: p, ...flavourCard }) => (
                <motion.div
                  key={key}
                  layout
                  // Switching category is done often, so no stagger: cards fade in together
                  // while the ones that stay slide into their new places
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.2, ease: 'easeOut', layout: { type: 'spring', duration: 0.4, bounce: 0 } }}
                >
                  <ProductCard product={p} availability={availability} onOpen={sheet.open} {...flavourCard} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          {section.items.map(p => {
            // Flavours with no photo of their own are still on the menu
            const others = flavourCards(p)?.others
            if (!others?.length) return null
            return (
              <p key={p._id} className="menu-also">
                {p.name} also come{p.name.endsWith('s') ? '' : 's'} in{' '}
                {others.map((f, i) => (
                  <span key={f}>
                    {i > 0 && (i === others.length - 1 ? ' and ' : ', ')}
                    <button type="button" className="text-link" onClick={() => sheet.open(p, { flavour: f })}>{f}</button>
                  </span>
                ))}.
              </p>
            )
          })}
        </section>
      ))}

      </div>
      <ProductSheet product={sheet.selected} initialOptions={sheet.initialOptions} onClose={sheet.close} />
    </div>
  )
}
