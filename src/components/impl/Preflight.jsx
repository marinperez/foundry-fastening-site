import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

const STEPS = [
  ['IK seeded from current joints', 'MoveIt solves each goal starting from where the arm is, wrist turned least about the bit.'],
  ['Straight-line waypoints IK’d once', 'Descend, feed and retract are solved before the tool spins; no planner call while it runs.'],
  ['/compute_fk clearance ≥ 30 mm & tip sag ≤ 10 mm', 'Tip, driver ends, camera corners and flange are replayed through forward kinematics.'],
  ['tool0_ctrl to tool0 offset', 'Goals are converted from the controller’s pose to the URDF frame using the offset measured now.'],
  ['Pre-run check passed before first move', 'Only then does the 200 Hz session start. Any failed check refuses the run.'],
]

/** One gate of the rail: ticks itself once it scrolls into view, and can be toggled by hand. */
function Gate({ i, title, note, last }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -18% 0px' })
  const [flip, setFlip] = useState(false)
  const done = seen !== flip                       // manual click toggles whatever the scroll set
  return (
    <li ref={ref} className="relative grid grid-cols-[24px_1fr] gap-4 pb-5 last:pb-0">
      <motion.button type="button" onClick={() => setFlip((f) => !f)}
        aria-pressed={done} aria-label={`${done ? 'Uncheck' : 'Check'} ${title}`}
        className={`relative z-10 mt-0.5 flex h-6 w-6 cursor-pointer items-center justify-center border border-ink text-[0.7rem] ${last ? 'rounded-full' : ''}`}
        initial={false}
        animate={{ backgroundColor: done ? (last ? '#0b0b0c' : '#f0660a') : '#ffffff', color: done && last ? '#f0660a' : '#0b0b0c' }}
        whileTap={{ scale: 0.88 }} transition={{ duration: 0.22 }}>
        <motion.span initial={false} animate={{ opacity: done ? 1 : 0.25, scale: done ? 1 : 0.8 }} transition={{ duration: 0.2 }}>✓</motion.span>
      </motion.button>
      <motion.span initial={false} animate={{ opacity: done ? 1 : 0.42 }} transition={{ duration: 0.3 }}>
        <span className={`mono block ${last ? 'font-semibold' : ''}`}>{String(i + 1).padStart(2, '0')} · {title}</span>
        <span className="mt-0.5 block text-sm text-ink-soft">{note}</span>
      </motion.span>
    </li>
  )
}

/** Vertical verification rail: each gate ticks as it reaches the viewport; click one to toggle it. */
export default function Preflight() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-25% 0px -25% 0px' })
  return (
    <ol ref={ref} className="relative mt-5" aria-label="Pre-run checks">
      <span aria-hidden="true" className="absolute bottom-3 left-[11px] top-3 w-px bg-ink/20" />
      <motion.span aria-hidden="true" className="absolute left-[11px] top-3 w-px origin-top bg-orange"
        style={{ height: 'calc(100% - 1.5rem)' }} initial={{ scaleY: 0 }} animate={{ scaleY: inView ? 1 : 0 }}
        transition={{ duration: 1.6, ease: 'linear' }} />
      {STEPS.map(([t, d], i) => (
        <Gate key={t} i={i} title={t} note={d} last={i === STEPS.length - 1} />
      ))}
    </ol>
  )
}
