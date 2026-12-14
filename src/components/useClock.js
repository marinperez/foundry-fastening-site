import { useEffect, useState } from 'react'

/** Seconds since mount, ticking only while `ref` is on screen and motion is allowed. */
export function useClock(ref, fps = 60) {
  const [t, setT] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, visible = false, last = 0
    const start = performance.now()
    const step = (now) => {
      if (!visible) return
      if (now - last >= 1000 / fps) { last = now; setT((now - start) / 1000) }
      raf = requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !reduce
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(step)
    })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [ref, fps])
  return t
}

export const smooth = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c) }
export const lerp = (a, b, k) => a + (b - a) * k
