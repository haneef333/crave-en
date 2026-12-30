import { useEffect, useState } from 'react'

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

// On a laptop a card wakes up when the mouse is over it. Phones can't hover,
// so there a card wakes up while it's in the middle of the screen.
export function useCentreActive(ref) {
  const [hovered, setHovered] = useState(false)
  const [centred, setCentred] = useState(false)
  const [hoverDevice] = useState(canHover)

  useEffect(() => {
    if (hoverDevice || !ref.current || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([entry]) => setCentred(entry.isIntersecting),
      { rootMargin: '-38% 0px -38% 0px' },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, hoverDevice])

  const hoverProps = hoverDevice
    ? { onPointerEnter: () => setHovered(true), onPointerLeave: () => setHovered(false), onFocus: () => setHovered(true), onBlur: () => setHovered(false) }
    : {}

  return { active: hoverDevice ? hovered : centred, hovered: hoverDevice && hovered, hoverProps }
}
