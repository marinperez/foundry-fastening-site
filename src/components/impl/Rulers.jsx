import { useEffect, useRef, useState } from 'react'

const PX_MM = 96 / 25.4 // CSS px per mm

/** Edge rulers (mm left, inch right) attached to a block; a sticky readout shows where the viewport center sits on them. */
export default function Rulers({ children }) {
  const ref = useRef(null)
  const [h, setH] = useState(0)
  const [pos, setPos] = useState(0)
  useEffect(() => {
    const el = ref.current
    const ro = new ResizeObserver(() => setH(el.offsetHeight)); ro.observe(el)
    const on = () => { const r = el.getBoundingClientRect(); setPos(Math.max(0, Math.min(r.height, window.innerHeight / 2 - r.top))) }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => { ro.disconnect(); window.removeEventListener('scroll', on) }
  }, [])
  const mm = pos / PX_MM, inch = pos / 96
  const mmLabels = Array.from({ length: Math.floor(h / (PX_MM * 10)) + 1 }, (_, i) => i * 10)
  const inLabels = Array.from({ length: Math.floor(h / 96) + 1 }, (_, i) => i)
  return (
    <div ref={ref} className="relative xl:px-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-12 border-r border-ink xl:block"
        style={{ backgroundImage: `repeating-linear-gradient(to bottom, #0b0b0c 0 1px, transparent 1px ${PX_MM}px), repeating-linear-gradient(to bottom, #0b0b0c 0 1px, transparent 1px ${PX_MM * 5}px)`, backgroundSize: '8px 100%, 14px 100%', backgroundPosition: 'right top, right top', backgroundRepeat: 'repeat-y' }}>
        {mmLabels.map((v) => <span key={v} className="mono absolute left-0 text-[0.62rem]" style={{ top: v * PX_MM - 6 }}>{v}</span>)}
        <div className="sticky top-1/2 flex items-center" style={{ marginTop: 0 }}>
          <span className="mono tnum -translate-y-1/2 bg-orange px-1 text-[0.66rem]">{mm.toFixed(0).padStart(4, '0')}<br />mm</span>
          <span className="h-px flex-1 -translate-y-1/2 bg-orange" />
        </div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-12 border-l border-ink xl:block"
        style={{ backgroundImage: `repeating-linear-gradient(to bottom, #0b0b0c 0 1px, transparent 1px 6px), repeating-linear-gradient(to bottom, #0b0b0c 0 1px, transparent 1px 24px), repeating-linear-gradient(to bottom, #0b0b0c 0 1px, transparent 1px 96px)`, backgroundSize: '6px 100%, 12px 100%, 20px 100%', backgroundPosition: 'left top, left top, left top', backgroundRepeat: 'repeat-y' }}>
        {inLabels.map((v) => <span key={v} className="mono absolute right-1 text-[0.62rem]" style={{ top: v * 96 + 2 }}>{v}″</span>)}
        <div className="sticky top-1/2 flex items-center justify-end">
          <span className="h-px flex-1 -translate-y-1/2 bg-orange" />
          <span className="mono tnum -translate-y-1/2 bg-orange px-1 text-right text-[0.66rem]">{inch.toFixed(2)}<br />in</span>
        </div>
      </div>
      {children}
    </div>
  )
}
