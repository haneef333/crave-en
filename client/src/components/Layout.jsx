import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Clock, LogOut, MapPin, Menu as MenuIcon, Phone, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { BAKERY } from '../config'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFlyToCart } from '../context/FlyToCartContext'
import CartDrawer from './CartDrawer'
import { AnimatedPrice, RollingNumber } from './Motion'

const tel = `tel:${BAKERY.phone.replace(/\s/g, '')}`

// The bakery's official logo (CRAVE EN with the whisk and cupcake), traced to
// vector shapes in client/public/brand/. It's used as a mask, so CSS picks its colour.
export function Logo({ className = '', tagline = false }) {
  return (
    <span className={`logo ${className}`}>
      <span className="logo-wordmark" aria-hidden="true" />
      {tagline && <span className="logo-tagline" aria-hidden="true" />}
    </span>
  )
}

function CartButton() {
  const { count, openCart } = useCart()
  const { registerTarget, landedAt } = useFlyToCart()
  const ref = useRef(null)
  useEffect(() => { registerTarget('nav', ref.current) }, [registerTarget])

  return (
    <button ref={ref} type="button" className="nav-icon nav-cart" onClick={openCart} aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
      <ShoppingBag size={26} strokeWidth={1.6} aria-hidden="true" />
      {/* The count bumps when a bake lands in the cart */}
      {count > 0 && (
        <motion.span
          key={landedAt}
          className="nav-cart-count"
          initial={landedAt ? { scale: 1.4 } : false}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.4, bounce: 0.35 }}
        >
          <RollingNumber value={count} />
        </motion.span>
      )}
    </button>
  )
}

function useNavItems() {
  const { user, isAdmin, logout } = useAuth()
  return {
    // The shop: always the same five in the bar
    links: [
      { to: '/menu', label: 'Menu' },
      { to: '/menu?category=Cakes', label: 'Cakes' },
      { to: '/menu?category=Brownies', label: 'Brownies' },
      { to: '/menu?category=Cookies', label: 'Cookies' },
      { to: '/#visit', label: 'Pickup', hash: true },
    ],
    // Signed in: under the account icon (and in the phone menu)
    account: [
      ...(user ? [{ to: '/orders', label: 'My orders' }] : []),
      ...(isAdmin ? [{ to: '/admin/menu', label: 'Manage menu' }, { to: '/admin/coupons', label: 'Coupons' }] : []),
    ],
    user,
    logout,
  }
}

// The account icon: "Log in" when signed out; signed in, it opens a small menu
function AccountMenu({ user, account, logout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return
    const onDown = e => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  if (!user) {
    return (
      <NavLink to="/login" className="nav-icon nav-account" aria-label="Log in" title="Log in">
        <UserRound size={25} strokeWidth={1.7} aria-hidden="true" />
      </NavLink>
    )
  }
  return (
    <div className="nav-account-wrap" ref={ref}>
      <button type="button" className="nav-icon nav-account" aria-expanded={open} aria-controls="account-menu" aria-label="Your account" onClick={() => setOpen(o => !o)}>
        <UserRound size={25} strokeWidth={1.7} aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="account-menu"
            className="account-menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          >
            <p className="account-menu-name">{user.name}</p>
            <ul>
              {account.map(item => <li key={item.to}><Link to={item.to}>{item.label}</Link></li>)}
              <li><button type="button" onClick={logout}><LogOut size={17} strokeWidth={1.75} aria-hidden="true" />Log out</button></li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Navbar() {
  const { links, account, user, logout } = useNavItems()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname, hash, search } = useLocation()
  const here = pathname + search
  const isHome = pathname === '/'
  const headerRef = useRef(null)
  // On the home page the nav floats, see-through, over the opening photos, and turns
  // into the white bar once you scroll past them
  const [over, setOver] = useState(() => isHome && typeof window !== 'undefined' && window.scrollY < 200)
  useEffect(() => {
    if (!isHome) { setOver(false); return undefined }
    let frame = 0
    const check = () => {
      frame = 0
      const cover = document.querySelector('.cover')
      const limit = (cover?.offsetHeight || window.innerHeight) - (headerRef.current?.offsetHeight || 96)
      setOver(window.scrollY < limit)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check) }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [isHome])

  // Close the phone menu whenever the page changes
  useEffect(() => { setMenuOpen(false) }, [pathname, hash])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = e => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  // Menu and its categories share a path, so the current one is found by the whole address
  const navLink = (item, className) => (
    <Link key={item.to} to={item.to} className={className} aria-current={!item.hash && here === item.to ? 'page' : undefined}>{item.label}</Link>
  )

  return (
    <header ref={headerRef} className={`site-header${isHome ? ' is-home' : ''}${over && !menuOpen ? ' is-over' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="brand" aria-label={`${BAKERY.name}, home`}>
          <Logo className="logo-header" />
        </Link>
        <nav className="main-nav" aria-label="Main">
          <div className="nav-links">
            {links.map(item => navLink(item, 'draw'))}
          </div>
        </nav>
        <div className="nav-tools">
          <Link to="/menu#search" className="nav-icon nav-search" aria-label="Search the menu">
            <Search size={25} strokeWidth={1.7} aria-hidden="true" />
          </Link>
          <AccountMenu user={user} account={account} logout={logout} />
          <CartButton />
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(o => !o)}
          >
            {menuOpen ? <X size={24} strokeWidth={1.75} aria-hidden="true" /> : <MenuIcon size={24} strokeWidth={1.75} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18 }}
          >
            <ul>
              {links.map(item => <li key={item.to}>{navLink(item)}</li>)}
              <li><Link to="/menu#search">Search</Link></li>
              {account.map(item => <li key={item.to}>{navLink(item)}</li>)}
              <li>
                {user
                  ? <button type="button" className="link-button" onClick={logout}>Log out</button>
                  : <NavLink to="/login">Log in</NavLink>}
              </li>
            </ul>
            <div className="mobile-menu-foot">
              <p><MapPin size={18} strokeWidth={1.75} aria-hidden="true" />{BAKERY.pickupAddress}</p>
              <p><Clock size={18} strokeWidth={1.75} aria-hidden="true" />{BAKERY.hours}</p>
              <p><Phone size={18} strokeWidth={1.75} aria-hidden="true" /><a href={tel}>Call or WhatsApp {BAKERY.phone}</a></p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

// On phones, a bar at the bottom keeps the cart one tap away while browsing
function MobileCartBar() {
  const { count, subtotal, openCart } = useCart()
  const { registerTarget } = useFlyToCart()
  const { pathname } = useLocation()
  const hidden = !count || pathname === '/checkout' || pathname.startsWith('/admin')

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.button
          type="button"
          ref={el => registerTarget('bar', el)}
          className="mobile-cart-bar"
          onClick={openCart}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
        >
          <span className="mobile-cart-bar-label"><ShoppingBag size={19} strokeWidth={1.75} aria-hidden="true" />View cart</span>
          <span>{count} item{count === 1 ? '' : 's'} · <AnimatedPrice value={subtotal} /></span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}

function Footer() {
  const { links } = useNavItems()
  const year = new Date().getFullYear()
  const phone = BAKERY.phone.replace(/\s/g, '')
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo className="logo-footer" tagline />
          <span className="sr-only">{BAKERY.name}: {BAKERY.slogan}</span>
        </div>
        <div className="footer-cols">
          <div className="footer-col">
            <h2>Pickup</h2>
            <p className="footer-address">{BAKERY.pickupAddress}</p>
          </div>
          <div className="footer-col">
            <h2>Orders</h2>
            <p className="footer-line"><Clock size={18} strokeWidth={1.75} aria-hidden="true" />{BAKERY.hours}</p>
            <p className="footer-line"><Phone size={18} strokeWidth={1.75} aria-hidden="true" /><span>Call or WhatsApp <a className="draw" href={`tel:${phone}`}>{BAKERY.phone}</a></span></p>
          </div>
          <nav className="footer-col" aria-label="Footer">
            <h2>Shop</h2>
            <ul>
              {links.slice(0, 4).map(item => <li key={item.to}><Link to={item.to} className="draw">{item.label}</Link></li>)}
              {BAKERY.instagram && <li><a className="draw" href={BAKERY.instagram} target="_blank" rel="noreferrer">Instagram</a></li>}
            </ul>
          </nav>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {year} {BAKERY.name}, {BAKERY.tagline.charAt(0).toLowerCase() + BAKERY.tagline.slice(1)}.</p>
        {BAKERY.cityLocal && <span lang="kn">{BAKERY.cityLocal}</span>}
      </div>
    </footer>
  )
}

// New pages fade in quickly. There is no exit animation, so a page never
// waits for the old one to finish leaving.
function AnimatedOutlet() {
  const location = useLocation()
  const outlet = useOutlet()

  useEffect(() => {
    if (location.hash) {
      // Links like /#cakes scroll to that section once the page has drawn
      const id = location.hash.slice(1)
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    } else if (!location.state?.sheet) {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, location.hash]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
    >
      {outlet}
    </motion.div>
  )
}

export default function Layout() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main">
        <AnimatedOutlet />
      </main>
      <Footer />
      <MobileCartBar />
      <CartDrawer />
    </>
  )
}
