import { motion } from 'framer-motion'
import { TEAM, asset } from '../data.js'
import { ease } from './ui.jsx'

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col bg-orange text-ink">
      {/* corner annotations */}
      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-2 gap-4 px-5 pt-20 sm:grid-cols-4 sm:px-8">
        {[['Course', 'MECHENG 206A'], ['Team', '31'], ['Where', 'UC Berkeley'], ['When', 'Fall 2026']].map(([k, v]) => (
          <div key={k} className="border-t border-ink pt-2">
            <p className="eyebrow opacity-70">{k}</p>
            <p className="mono text-[0.85rem]">{v}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-1 flex-col justify-center px-3 py-10">
        <motion.div initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease }}>
          <h1 className="sr-only">Foundry Fastening</h1>
          <img src={asset('foundrychrome.png')} alt="" aria-hidden="true" width="1110" height="579" decoding="async" fetchPriority="high"
              className="mx-auto block h-auto w-full max-w-[680px]" />
        </motion.div>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.12, ease }}
          className="mx-auto mt-4 max-w-[34ch] text-center text-[clamp(1.15rem,2.2vw,1.6rem)] font-medium leading-snug tracking-[-0.01em]">
          A robotic arm that locates the screw and drives it home.
        </motion.p>
      </div>

      <div className="mx-auto w-full max-w-[1240px] px-5 pb-6 sm:px-8">
        <div className="flex flex-col gap-3 border-t border-ink pt-3 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="text-[0.95rem] font-medium">{TEAM.map((t) => t.name).join(' · ')}</p>
          <a href="#intro" className="mono shrink-0 link-u">↓ 01 Intro</a>
        </div>
      </div>
    </section>
  )
}
