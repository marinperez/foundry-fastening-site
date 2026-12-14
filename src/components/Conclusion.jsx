import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Reveal, SectionHead, Wrap } from './ui.jsx'

const HARD = [
  ['Hardware', 'No magnetic bit', 'The driver cannot hold a loose screw, so picking from the table or a box (Goals 3 and 4) was not possible with this tool.'],
  ['Hardware', 'A bit that slides', 'The bit is held only by a printed part. It slid at least twice, moving the tip by up to ~0.85 mm; we re-check its pixel and redo the touch calibration after any crash.'],
  ['Hardware', 'An unclamped part', 'Driving one screw pivots the ring up to 23°, which moves the opposite screw by 24 mm. Every screw is found again from hover before it is driven, and the torque target had to drop to 0.10 Nm.'],
  ['Hardware', 'A URDF that is not this robot', 'Its wrist frame is rotated and its flange is ~5 mm off the controller’s pose. The camera and screwdriver are not in MoveIt’s model, so we wrote our own clearance check.'],
  ['Software', 'Glare and small targets', 'Reflective heads over grooved rails gave about 40 false circles; a light grey plate broke the rim detector. Searching only inside the projected part and a bright-spot fallback fixed both.'],
  ['Software', 'Depth that cannot see a head', 'The ZED reads a 5 mm head as 0.5–1.5 mm tall and sees nothing closer than ~12 cm. Head height comes from two-view triangulation instead.'],
  ['Software', 'The controller’s own limits', 'A 15 s time limit ended every early cycle before torque; after shortening the approach, one run over-drove a screw and was e-stopped. Most OK results report a 0–87° angle that we cannot yet explain.'],
  ['Software', 'A shared, fragile computer', 'SciPy is broken against NumPy 2 on the Jetson, raw images do not reach Python, and one blocking network call stopped the 200 Hz stream. Every slow call now runs in its own thread.'],
]
const NEXT = [
  'Clamp the part, then raise the torque target and check by hand that “OK” means tight.',
  'Feed only to the seated depth and hold, instead of up to 18 mm.',
  'A magnetic, rigidly mounted bit: unlocks Goals 3 and 4 and removes the slide.',
  'A correct URDF with the camera and screwdriver, so MoveIt checks collisions itself.',
  'Seating check for three or four raised screws, and a printed marker as a height reference.',
]

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }

function Screw({ kind }) {
  if (kind === 'top') return (
    <g>
      <circle r="16" fill="url(#scrMetal)" stroke="#0b0b0c" strokeWidth="1.2" />
      <path d="M-6 -3.5 L0 -7 L6 -3.5 L6 3.5 L0 7 L-6 3.5 Z" fill="#0b0b0c" />
    </g>
  )
  return (
    <g>
      <rect x="-14" y="-30" width="28" height="11" rx="3" fill="url(#scrMetal)" stroke="#0b0b0c" strokeWidth="1.2" />
      <rect x="-7" y="-19" width="14" height="44" fill="url(#scrMetal)" stroke="#0b0b0c" strokeWidth="1.2" />
      {[-15, -9, -3, 3, 9, 15, 21].map((y) => <line key={y} x1="-7" x2="7" y1={y} y2={y + 4} stroke="#0b0b0c" strokeOpacity="0.6" />)}
    </g>
  )
}

/** Every screw the cell drove on the robot. Hover or tap one to read its run. */
const RUNS = [
  ['ring · 4 / 4', '01:01 UTC, 11 Dec'], ['ring · 4 / 4', '01:10 UTC, 11 Dec'], ['ring · 4 / 4', '01:50 UTC, 11 Dec'],
  ['ring · 3 / 4', 'the last one hit the 18 mm travel limit'], ['ring · 2 / 4', 'two skipped after three tries'],
  ['any shape · 4 / 4', 'square, 04:48 UTC'], ['any shape · 3 / 3', 'pentagon, 04:54 UTC'],
  ['any shape · 2 / 2', '04:45 UTC'], ['any shape · 2 / 3', 'one reached the travel limit'],
  ['state check · 3 + hole', 'found the proud screw, skipped the seated ones'],
]

function ScatteredScrews() {
  const [open, setOpen] = useState(-1)
  const screws = useMemo(() => {
    const r = rng(37)
    return RUNS.map((_, i) => ({
      x: 72 + i * 96 + (r() - 0.5) * 24,
      y: 78 + (r() - 0.5) * 58,
      rot: (r() - 0.5) * 70,
      kind: r() > 0.45 ? 'top' : 'side',
    }))
  }, [])
  return (
    <svg viewBox="0 0 1040 214" className="h-auto w-full" role="img" aria-label="Every screw the cell drove on the robot; select one to read its run">
      <defs>
        <linearGradient id="scrMetal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6f7886" /><stop offset="0.3" stopColor="#f1f5f9" />
          <stop offset="0.55" stopColor="#c2cad4" /><stop offset="1" stopColor="#737c8a" />
        </linearGradient>
      </defs>
      {screws.map((s, i) => (
        <g key={i} tabIndex={0} role="button" aria-label={RUNS[i][0]} style={{ cursor: 'pointer', outline: 'none' }}
          onMouseEnter={() => setOpen(i)} onMouseLeave={() => setOpen(-1)}
          onFocus={() => setOpen(i)} onBlur={() => setOpen(-1)} onClick={() => setOpen(open === i ? -1 : i)}>
          <circle cx={s.x} cy={s.y} r="30" fill="transparent" />
          <motion.g animate={{ rotate: open === i ? s.rot + 150 : s.rot, scale: open === i ? 1.12 : 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}>
            <g transform={`translate(${s.x} ${s.y})`}><Screw kind={s.kind} /></g>
          </motion.g>
        </g>
      ))}
      <line x1="0" y1="168" x2="1040" y2="168" stroke="#0b0b0c" strokeOpacity="0.18" />
      <g transform="translate(0 190)">
        <text x="0" y="0" style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 600 }} fill={open >= 0 ? '#b84a00' : '#9aa1ab'}>
          {open >= 0 ? RUNS[open][0] : '10 runs on the robot'}
        </text>
        <text x="1040" y="0" textAnchor="end" style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }} fill="#5c6472">
          {open >= 0 ? RUNS[open][1] : 'hover or tap a screw'}
        </text>
      </g>
    </svg>
  )
}

export default function Conclusion() {
  return (
    <section id="conclusion" className="bg-white py-24 sm:py-32">
      <Wrap>
        <SectionHead index="05" label="Conclusion" title="Goals 1 and 2 run, but we had some difficulties along the way."
          lead="Goals 1 and 2 run end to end: three complete 4 / 4 runs on the ring, and screw_anything on other shapes. We spent time troubleshooting the difficulties below." />
        <div className="mt-14 border-t border-ink">
          {HARD.map(([cat, t, d]) => (
            <Reveal key={t} className="grid gap-2 border-b border-ink/20 py-4 md:grid-cols-12 md:gap-6">
              <span className="mono md:col-span-2">{cat}</span>
              <span className="font-semibold md:col-span-3">{t}</span>
              <span className="text-[0.95rem] text-ink-soft md:col-span-7">{d}</span>
            </Reveal>
          ))}
        </div>
      </Wrap>
      <div className="mt-16 border-y border-ink bg-paper">
        <Wrap className="py-8"><ScatteredScrews /></Wrap>
      </div>
      <Wrap>
        <Reveal className="mt-14 grid gap-6 md:grid-cols-12">
          <div className="md:col-span-3"><p className="eyebrow">Flaws and next steps</p></div>
          <ol className="md:col-span-9">
            {NEXT.map((n, i) => (<li key={i} className="grid grid-cols-[2.4rem_1fr] border-t border-ink/20 py-3"><span className="mono">{String(i + 1).padStart(2, '0')}</span><span>{n}</span></li>))}
          </ol>
        </Reveal>
      </Wrap>
    </section>
  )
}
