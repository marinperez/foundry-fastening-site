import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SECTIONS } from '../data.js'
import { ease } from './ui.jsx'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const [active, setActive] = useState('')
  const box = useRef(null)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.8)
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el) })
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect() }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onDown = (e) => box.current && !box.current.contains(e.target) && setOpen(false)
    window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', onDown)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown) }
  }, [open])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? 'border-b border-ink bg-white/90 backdrop-blur' : 'border-b border-transparent'}`}>
      <div className="mx-auto flex h-14 max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-baseline gap-3">
          <span className="whitespace-nowrap text-[0.95rem] font-semibold tracking-[-0.02em] sm:text-[1.02rem]">Foundry Fastening</span>
          <span className="mono hidden opacity-70 sm:inline">206A</span>
        </a>
        <div className="flex items-center gap-2 sm:gap-3">
          <a href="#results" aria-label="Watch it work: jump to the demo videos"
            className="group flex h-9 items-center gap-2 border border-ink bg-ink px-2.5 text-white transition-colors duration-200 hover:bg-orange hover:border-orange sm:px-4">
            <span aria-hidden="true" className="block h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-current transition-transform duration-200 group-hover:translate-x-0.5" />
            <span className="eyebrow whitespace-nowrap sm:hidden">Demo</span>
            <span className="eyebrow hidden whitespace-nowrap sm:inline">Watch it work</span>
          </a>

        <div ref={box} className="relative">
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu"
            className="flex h-9 items-center gap-3 border border-ink bg-white px-3 transition-colors duration-200 hover:bg-ink hover:text-white">
            <span className="eyebrow">{open ? 'Close' : 'Menu'}</span>
            <span aria-hidden="true" className="relative block h-2.5 w-4">
              <span className={`absolute left-0 h-px w-4 bg-current transition-transform duration-300 ${open ? 'top-1 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-px w-4 bg-current transition-transform duration-300 ${open ? 'top-1 -rotate-45' : 'top-2.5'}`} />
            </span>
          </button>
          <AnimatePresence>
            {open && (
              <motion.nav id="site-menu" aria-label="Sections"
                initial={{ opacity: 0, y: -6, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                exit={{ opacity: 0, y: -4, clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.3, ease }}
                className="absolute right-0 top-[calc(100%+8px)] w-[min(19rem,calc(100vw-2.5rem))] border border-ink bg-white">
                <ol>
                  {SECTIONS.map(([id, label], i) => (
                    <li key={id} className={i ? 'border-t border-ink/20' : ''}>
                      <a href={`#${id}`} onClick={() => setOpen(false)} aria-current={active === id ? 'true' : undefined}
                        className="group grid grid-cols-[2.2rem_1fr_auto] items-center px-4 py-3 transition-colors duration-200 hover:bg-orange">
                        <span className="mono opacity-60 group-hover:opacity-100">{String(i + 1).padStart(2, '0')}</span>
                        <span className="font-medium">{label}</span>
                        <span aria-hidden="true" className={`h-2 w-2 ${active === id ? 'bg-orange group-hover:bg-ink' : 'bg-transparent'}`} />
                      </a>
                    </li>
                  ))}
                </ol>
                <p className="mono border-t border-ink px-4 py-2 opacity-70">MECHENG 206A · Team 31</p>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
        </div>
      </div>
    </header>
  )
}
