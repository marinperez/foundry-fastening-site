import { motion } from 'framer-motion'

export const ease = [0.22, 1, 0.36, 1]

export function Reveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.32, delay, ease }}>
      {children}
    </motion.div>
  )
}

export function Wrap({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>
}

/** Editorial section opener: index column + headline column, under a full hairline. */
export function SectionHead({ index, label, title, lead, dark = false }) {
  const c = dark ? 'text-ink' : 'text-ink'
  return (
    <Reveal className={`grid gap-6 border-t ${dark ? 'border-ink' : 'border-ink'} pt-6 md:grid-cols-12 ${c}`}>
      <div className="md:col-span-3">
        <p className="eyebrow">§ {index}</p>
        <p className="eyebrow mt-1 opacity-70">{label}</p>
      </div>
      <div className="md:col-span-9">
        <h2 className="text-[clamp(2.1rem,4.6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">{title}</h2>
        {lead && <p className={`mt-5 max-w-[62ch] text-lg ${dark ? 'text-ink' : 'text-ink-soft'}`}>{lead}</p>}
      </div>
    </Reveal>
  )
}

export function Code({ children }) {
  return <code className="mono rounded-[2px] bg-silver px-1 py-px text-ink">{children}</code>
}

/** Labelled placeholder slot (still-needed media). */
export function Slot({ label, ratio = '1:1', className = '', children }) {
  const [w, h] = ratio.split(':').map(Number)
  return (
    <div className={`chrome-fill relative flex items-end justify-between border border-ink p-3 ${className}`} style={{ aspectRatio: `${w}/${h}` }}>
      {children}
      <span className="eyebrow text-ink">{label}</span>
      <span className="mono text-ink">{ratio}</span>
    </div>
  )
}

/** Key/value fact row with a hairline. */
export function Fact({ k, v, note }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-t border-ink/20 py-2.5">
      <span className="text-[0.95rem]">{k}</span>
      <span className="mono tnum text-right text-[0.82rem] font-semibold">{v}</span>
      {note && <span className="col-span-2 text-sm text-ink-soft">{note}</span>}
    </div>
  )
}
