// A huge word behind a section that slides sideways as you scroll past,
// so the bakes in front seem to move over it.
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

export default function ScrollWord({ text, from = '8%', to = '-38%', className = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], [from, to])
  return (
    <div ref={ref} className={`scroll-word ${className}`} aria-hidden="true">
      <motion.span style={reduce ? undefined : { x }}>{text}</motion.span>
    </div>
  )
}
