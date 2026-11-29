import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Search, X } from 'lucide-react'
import { errorMessage, getProducts } from '../api/client'
import ProductCard from '../components/ProductCard'
import ProductSheet from '../components/ProductSheet'
import { SkeletonGrid } from '../components/Motion'
import { useAvailability, useMeta } from '../hooks/useBakeryData'
import { useProductSheet } from '../hooks/useProductSheet'

export default function Menu() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || ''
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const meta = useMeta()
  const availability = useAvailability()
  const sheet = useProductSheet(products)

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
    if (category || query.trim()) return [{ name: null, items: visible }]
    const out = []
    for (const p of visible) {
      const last = out[out.length - 1]
      if (last?.name === p.category) last.items.push(p)
      else out.push({ name: p.category, items: [p] })
    }
    return out
  }, [visible, category, query])

  function chooseCategory(c) {
    const next = new URLSearchParams(params)
    if (c) next.set('category', c)
    else next.delete('category')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="container page">
      <div className="page-head">
        <h1>Menu</h1>
        <div className="search">
          <Search className="search-icon" size={19} strokeWidth={1.75} aria-hidden="true" />
          <input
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

      <div className="chips" role="tablist" aria-label="Categories">
        {['', ...(meta?.categories || [])].map(c => {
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
          {section.name && <h2 id={`menu-${section.name}`} className="menu-section-title">{section.name}</h2>}
          <motion.div className="product-grid" layout>
            <AnimatePresence mode="popLayout">
              {section.items.map(p => (
                <motion.div
                  key={p._id}
                  layout
                  // Switching category is done often, so no stagger: cards fade in together
                  // while the ones that stay slide into their new places
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.2, ease: 'easeOut', layout: { type: 'spring', duration: 0.4, bounce: 0 } }}
                >
                  <ProductCard product={p} availability={availability} onOpen={sheet.open} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>
      ))}

      <ProductSheet product={sheet.selected} onClose={sheet.close} />
    </div>
  )
}
