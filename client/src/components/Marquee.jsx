// Text or photos that keep sliding sideways, like a ribbon round a cake box.
// The row is drawn twice so the loop has no gap. Stops for "reduce motion".
import { Fragment } from 'react'
import Doodle, { DOODLE_NAMES } from './Doodles'

// A small sprinkle drawn between the words
export function Sprinkle() {
  return (
    <svg className="sprinkle" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="9" y="1" width="6" height="22" rx="3" />
      <rect x="9" y="1" width="6" height="22" rx="3" transform="rotate(60 12 12)" />
      <rect x="9" y="1" width="6" height="22" rx="3" transform="rotate(120 12 12)" />
    </svg>
  )
}

export function Ribbon({ words, reverse = false, className = '', speed = 38 }) {
  const row = (copy) => (
    <div className="marquee-row" aria-hidden={copy ? 'true' : undefined}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="marquee-word">{w}</span>
          <Sprinkle />
        </Fragment>
      ))}
    </div>
  )
  return (
    <div className={`ribbon ${className}`}>
      <p className="sr-only">{words.join(', ')}</p>
      <div className={`marquee-track${reverse ? ' is-reverse' : ''}`} style={{ '--marquee-speed': `${speed}s` }} aria-hidden="true">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}

export function PhotoStrip({ photos, speed = 60 }) {
  const row = copy => (
    <ul className="marquee-row photo-row" aria-hidden={copy ? 'true' : undefined}>
      {photos.map((p, i) => (
        <li key={i} className="strip-photo" style={{ '--tilt': `${i % 2 ? 2 : -2}deg` }}>
          <img src={p.src} alt={copy ? '' : p.alt} loading="lazy" decoding="async" />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="photo-strip">
      <div className="marquee-track" style={{ '--marquee-speed': `${speed}s` }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}

// Arch-topped photos, tall and short in turn, with a drawing after every second
// one, sliding past without stopping (the hero of the home page)
export function ArchStrip({ photos, speed = 70, eager = 3 }) {
  const items = []
  photos.forEach((p, i) => {
    items.push({ type: 'photo', ...p, tall: i % 2 === 0 })
    if (i % 2 === 1) items.push({ type: 'doodle', name: DOODLE_NAMES[Math.floor(i / 2) % DOODLE_NAMES.length] })
  })
  const row = copy => (
    <ul className="marquee-row arch-row" aria-hidden={copy ? 'true' : undefined}>
      {items.map((it, i) => (it.type === 'photo' ? (
        <li key={i} className={`arch${it.tall ? ' is-tall' : ''}`}>
          <img src={it.src} alt={copy ? '' : it.alt} width="820" height="820" loading={!copy && i < eager ? 'eager' : 'lazy'} decoding="async" />
        </li>
      ) : (
        <li key={i} className="arch-doodle"><Doodle name={it.name} /></li>
      )))}
    </ul>
  )
  return (
    <div className="arch-strip">
      <div className="marquee-track" style={{ '--marquee-speed': `${speed}s` }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}

// Rows of bake photos drifting slowly past in turns, tilted like a table seen from
// above. The background of the opening screen until there's one wide photo for it.
export function PhotoWall({ photos, rows = 5 }) {
  return (
    <div className="photo-wall">
      {Array.from({ length: rows }, (_, r) => {
        const start = (r * 4) % photos.length
        const list = [...photos.slice(start), ...photos.slice(0, start)]
        return (
          <div key={r} className="wall-row">
            <div className={`marquee-track${r % 2 ? ' is-reverse' : ''}`} style={{ '--marquee-speed': `${120 + r * 22}s` }}>
              {[0, 1].map(copy => (
                <div key={copy} className="marquee-row wall-tiles">
                  {list.map((p, i) => <img key={i} src={p.src} alt="" width="820" height="820" decoding="async" />)}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
