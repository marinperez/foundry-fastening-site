import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { Code, Reveal, SectionHead, Wrap } from './ui.jsx'

const MILESTONES = [
  ['01', 'Making the frames agree', 'The URDF wrist frame and the controller’s pose differ by a 90° axis swap and ~5 mm. We measure both the camera and bit directly from tool0_ctrl, the flange pose the controller reports.', 'tool0_ctrl'],
  ['02', 'Wrist hand-eye calibration', 'Using 11 views of a ChArUco calibration board, we solve the fixed 3D transform between the robot flange and the ZED X Mini lens.', '1.76 mm · 0.18° RMS'],
  ['03', 'Calibrate the bit tip', 'Touching a mark on paper establishes the 93 mm bit length and sets the tip transform from the wrist.', 'σ 0.005 mm'],
  ['04', 'Find the part', 'Using full-resolution depth and RANSAC plane fitting, we isolate the table and raised part, then locate its flat top surface within ~3 mm of the bolt circle.', '1920 × 1200 depth'],
  ['05', 'Locating every screw head', 'Inside the part boundary, we detect circular screw heads in color (using glare highlights when dark rims wash out) and compare two angled views to flag unseated screws.', '4 / 4 heads'],
  ['06', 'Close the loop', 'A live tracker compares the bit tip and screw head in the same camera frame and shifts the arm sideways before driving.', '3.6 → 0.14 mm'],
  ['07', 'Drive the screw', 'Feed at 1.2 mm/s to match the screw thread pitch, stopping when the controller signals completion.', '1.2 mm/s · 0.10 Nm'],
  ['08', 'Any part, any layout', '`screw_anything`: square, round or five-sided tops, any number of screws, random order.', '15 / 18 screws'],
]

const GOALS = [
  { n: 'Goal 1', title: 'Single screw in place', status: 'Achieved', tone: 'done',
    steps: ['Screw pre-placed in its hole, drive in frame', 'Detect the head and drive', 'Center the screwdriver above the drive', 'Rotate and descend in −z until target torque', 'Retract', 'Return home'] },
  { n: 'Goal 2', title: 'Multiple screws in place', status: 'Achieved', tone: 'done',
    steps: ['Several screws pre-placed in frame', 'Detect the target screw', 'Insert the bit into the drive', 'Drive to target torque', 'Retract, then sequence through the rest', 'Return home'] },
  { n: 'Goals 3 and 4', title: 'Scattered screws', status: 'Future scope · blocked by a non-magnetic bit', tone: 'future',
    steps: ['Unsorted screws on the table or in a box', 'Align perpendicular to a loose screw’s drive and pick it up magnetically', 'Move to a tuck pose, then locate the target hole', 'Spin and descend to target torque', 'Lift straight up to release', 'Repeat until every hole is filled'] },
]

const STRETCH = [
  ['Torque feedback as the stop', 'Met',
   'The feed stops when the Power Focus reports its tightening result, not at a fixed depth. Whether “OK” at the 0.10 Nm target means a truly tight screw is still open.'],
  ['Retry when a screw fails', 'Met',
   'Up to three tries per screw: back to hover, look again, approach again. Never after the driver has started, and a screw that fails three times is skipped and reported.'],
  ['A third part, a different shape', 'Met',
   'screw_anything drives a flat top of any outline, with any number of screws in a random order. Run on a ring, a square and a pentagon.'],
  ['Screw state classification', 'Added, partly working',
   'Not in the proposal. Two angled views measure each head by parallax to tell seated from proud from an empty hole. It runs on the robot but is not reliable yet.'],
]

const TRADEOFFS = [
  ['Classical vision, no learned model', 'Every failure points to a stage we can read and fix; no training data to collect.', 'Thresholds are tuned to lighting and surface: a light grey plate broke the first head detector.'],
  ['Camera on the wrist, beside the bit', 'Close views when it matters, and the bit tip and screw appear in the same image.', 'Calibration error moves with the arm, and the bit hides the head in the last few millimeters.'],
  ['Screw axis = straight down, not the fitted face', 'The 90 mm face fit leaned 2.8–3.8° in every run; the table fit agrees with vertical to ~0.6°.', 'Assumes the part lies flat; the run refuses if the face tilts more than 8°.'],
  ['Close the loop on the image instead of perfecting calibration', 'Hand-eye error cancels when tip and head are measured in one frame: 3.6 → 0.14 mm.', 'Needs the head in view; the tracker loses it under the bit, so the last 4 mm are blind.'],
  ['Feed rate matched to the thread instead of a compliant holder', '0.7 mm pitch × 100 rpm / 60 = 1.2 mm/s keeps the bit seated without a force sensor.', 'A mismatch pushes or lifts the bit; an 18 mm travel limit is the backstop.'],
  ['One control session, 200 Hz streaming for the whole run', 'No stop-start between moves; the arm is held still while the computer thinks.', 'Any blocking call stalls the stream: every network call runs in its own thread.'],
]

function WindingPath() {
  const box = useRef(null)
  const [w, setW] = useState(1000)
  const [reached, setReached] = useState(0)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(box.current); return () => ro.disconnect()
  }, [])
  const { scrollYProgress } = useScroll({ target: box, offset: ['start 70%', 'end 80%'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  const N = MILESTONES.length
  useMotionValueEvent(p, 'change', (v) => setReached(Math.floor(v * (N + 1.15))))

  const mobile = w < 760
  const rowH = mobile ? 168 : 150
  const X = (i) => (mobile ? (i % 2 ? 46 : 18) : w * (i % 2 ? 0.58 : 0.42))
  const factoryTop = N * rowH + 30
  const door = { x: mobile ? Math.min(w / 2, 170) : w / 2, y: factoryTop + 168 }
  let d = `M ${X(0)} 0`, prev = { x: X(0), y: 0 }
  for (let i = 0; i < N; i++) {
    const y = (i + 0.5) * rowH, c = (y - prev.y) / 2
    d += ` C ${prev.x} ${prev.y + c} ${X(i)} ${y - c} ${X(i)} ${y}`
    prev = { x: X(i), y }
  }
  d += ` C ${prev.x} ${prev.y + 90} ${door.x} ${door.y - 110} ${door.x} ${door.y}`
  const H = factoryTop + 284
  const lit = reached > N

  return (
    <div ref={box} className="relative mt-14 overflow-x-clip" style={{ height: H }}>
      <svg className="absolute inset-0" width={w} height={H} aria-hidden="true">
        <defs>
          <radialGradient id="factoryGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffb36b" stopOpacity="0.95" /><stop offset="0.55" stopColor="#f0660a" stopOpacity="0.6" /><stop offset="0.85" stopColor="#f0660a" stopOpacity="0.22" /><stop offset="1" stopColor="#f0660a" stopOpacity="0" />
          </radialGradient>
          <filter id="winGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <path d={d} fill="none" stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" />
        <motion.path d={d} fill="none" stroke="#f0660a" strokeWidth="10" strokeLinecap="round" style={{ pathLength: p }} />
        {MILESTONES.map((m, i) => (
          <g key={m[0]} transform={`translate(${X(i)} ${(i + 0.5) * rowH})`}>
            <circle r="11" fill={reached > i ? '#0b0b0c' : '#fff'} stroke="#0b0b0c" strokeWidth="1.5" style={{ transition: 'fill 300ms' }} />
            <circle r="3.5" fill={reached > i ? '#f0660a' : '#0b0b0c'} />
          </g>
        ))}
        <g transform={`translate(${door.x - 160} ${factoryTop})`}>
          <ellipse cx="160" cy="93" rx="206" ry="158" fill="url(#factoryGlow)" style={{ opacity: lit ? 1 : 0, transition: 'opacity 450ms' }} />
          <path d="M40 168 V92 L80 62 V92 L120 62 V92 L160 62 V92 L200 62 V92 L240 62 V92 L280 62 V168 Z" fill="#0b0b0c" />
          <rect x="226" y="18" width="16" height="50" fill="#0b0b0c" /><rect x="252" y="34" width="12" height="34" fill="#0b0b0c" />
          <g filter="url(#winGlow)" style={{ opacity: lit ? 1 : 0.12, transition: 'opacity 450ms' }}>
            {[60, 100, 200, 240].map((x) => <rect key={x} x={x} y="108" width="22" height="14" fill="#ffd29e" />)}
            {[60, 100, 200, 240].map((x) => <rect key={x + 'b'} x={x} y="132" width="22" height="14" fill="#ffb36b" />)}
            <rect x="146" y="118" width="28" height="50" fill="#ffe1bd" />
          </g>
        </g>
      </svg>
      {MILESTONES.map(([k, t, text, metric], i) => {
        const left = !mobile && i % 2 === 0
        return (
          <div key={k} className="absolute" style={{
            top: (i + 0.5) * rowH - 22,
            ...(mobile ? { left: 76, right: 0 } : left ? { right: w - X(i) + 36, width: Math.min(360, X(i) - 40) } : { left: X(i) + 36, width: Math.min(360, w - X(i) - 40) }),
            textAlign: left ? 'right' : 'left', opacity: reached > i ? 1 : 0.38, transition: 'opacity 350ms',
          }}>
            <p className="mono"><span className="opacity-60">{k}</span> · <span className="font-semibold">{metric}</span></p>
            <h3 className="text-xl font-semibold leading-tight tracking-[-0.01em]">{t}</h3>
            <p className="mt-1 text-[0.92rem] leading-snug text-ink-soft">{text.split('`').map((s, j) => (j % 2 ? <Code key={j}>{s}</Code> : s))}</p>
          </div>
        )
      })}
    </div>
  )
}

export default function Design() {
  return (
    <section id="design" className="bg-white py-24 sm:py-32">
      <Wrap>
        <SectionHead index="02" label="Design" title="8 steps from raw camera frames to a seated screw"
          lead="Each step on the path removes one source of error, creating a fastening cell that measures and plans each step before driving a screw." />
        <WindingPath />

        <Reveal className="mt-24">
          <div className="grid gap-6 border-t border-ink pt-6 md:grid-cols-12">
            <p className="eyebrow md:col-span-3">System goals</p>
            <p className="max-w-[60ch] text-lg text-ink-soft md:col-span-9">Four goals of increasing difficulty. Goals 1 and 2 run on the robot. Goals 3 and 4 both need a magnetic bit to pick a loose screw up, which this tool does not have, so they are shown together.</p>
          </div>
        </Reveal>
        <div className="mt-8 grid border-t border-ink sm:grid-cols-2 lg:grid-cols-3">
          {GOALS.map((g, i) => (
            <Reveal key={g.n} delay={i * 0.04} className={`border-b border-ink py-6 sm:px-5 ${i % 2 ? 'sm:border-l' : ''} ${i ? 'lg:border-l' : ''} ${i === 0 ? 'sm:pl-0' : ''}`}>
              <div className="flex items-center justify-between gap-3">
                <p className="mono">{g.n}</p>
                <span className={`mono px-1.5 py-0.5 ${g.tone === 'done' ? 'bg-orange text-ink' : 'border border-ink'}`}>{g.tone === 'done' ? '● ' : '○ '}{g.status.split(' · ')[0]}</span>
              </div>
              <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-[-0.02em]">{g.title}</h3>
              {g.status.includes(' · ') && <p className="mono mt-1 text-orange-deep">{g.status.split(' · ')[1]}</p>}
              <ol className="mt-4 space-y-1.5 text-[0.93rem]">
                {g.steps.map((s, j) => (<li key={j} className="grid grid-cols-[1.6rem_1fr]"><span className="mono pt-0.5 opacity-60">{j + 1}</span><span>{s}</span></li>))}
              </ol>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16">
          <div className="border border-ink">
            <div className="grid gap-4 border-b border-ink p-5 md:grid-cols-12 md:items-end sm:p-6">
              <div className="md:col-span-7">
                <p className="eyebrow">Reach goals</p>
                <h3 className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.02em]">Goals 3 and 4 were blocked, so we went after the stretch goals from our proposal.</h3>
              </div>
              <p className="max-w-[46ch] text-ink-soft md:col-span-5">Picking a loose screw up needs a magnetic bit, and ours is not. Rather than stop at Goal 2 we took the four stretch goals we had written down, and added one we had not.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4">
              {STRETCH.map(([title, status, note], i) => (
                <div key={title} className={`border-ink p-5 sm:p-6 ${i % 2 ? 'sm:border-l' : ''} ${i ? 'lg:border-l' : ''} ${i < 2 ? 'border-b sm:border-b' : 'border-b sm:border-b-0'} lg:border-b-0`}>
                  <span className={`mono inline-block px-1.5 py-0.5 ${status === 'Met' ? 'bg-ink text-white' : 'border border-ink'}`}>{status === 'Met' ? '● ' : '○ '}{status}</span>
                  <h4 className="mt-3 text-lg font-semibold leading-snug tracking-[-0.01em]">{title}</h4>
                  <p className="mt-2 text-[0.93rem] text-ink-soft">{note}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-24">
          <div className="grid gap-6 border-t border-ink pt-6 md:grid-cols-12">
            <p className="eyebrow md:col-span-3">Design criteria</p>
            <div className="grid gap-x-8 md:col-span-9 md:grid-cols-2">
              {[['Calibration error, open loop', '≤ 2 mm RMS'], ['Lateral error at the screw', '≈ 1 mm'], ['Stop on controller result', 'MID 0061'], ['Maximum downward travel', '18 mm safety limit'], ['Feed rate', '1.2 mm/s (100 rpm)'], ['Path clearance above the part', '≥ 30 mm'], ['Fail-safe on any error', 'tool off, arm freezes']].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-t border-ink/20 py-2.5"><span>{k}</span><span className="mono font-semibold">{v}</span></div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-16">
          <p className="eyebrow">Choices and trade-offs</p>
          <div className="mt-4 border-t border-ink">
            <div className="hidden grid-cols-12 gap-6 border-b border-ink/20 py-2 md:grid">
              <span className="mono col-span-4 opacity-60">Decision</span><span className="mono col-span-4 opacity-60">Why</span><span className="mono col-span-4 opacity-60">What it costs</span>
            </div>
            {TRADEOFFS.map(([a, b, c]) => (
              <div key={a} className="grid gap-2 border-b border-ink/20 py-4 md:grid-cols-12 md:gap-6">
                <p className="font-semibold md:col-span-4">{a}</p>
                <p className="text-[0.95rem] text-ink-soft md:col-span-4">{b}</p>
                <p className="text-[0.95rem] text-ink-soft md:col-span-4"><span className="mono mr-2 text-orange-deep md:hidden">cost</span>{c}</p>
              </div>
            ))}
          </div>

        </Reveal>
      
      <Reveal className="mt-16 border-y border-ink py-10 sm:py-12">
        <p className="mx-auto max-w-3xl text-center text-[1.25rem] leading-[1.6] tracking-[-0.01em] sm:text-[1.4rem]">
          <span className="font-semibold">Robustness, durability, efficiency.</span> Every stage checks its own output before the arm moves and retries up to three times before skipping a screw; it never retries after the screwdriver has started. Whenever a cycle finishes or aborts, the driver power cuts off automatically. For continuous factory use, the main mechanical limits are the 3D-printed plastic bit holder (which can slip under high load) and keeping the part unclamped (which lets it shift slightly if over-torqued).
        </p>
        <ul className="mx-auto mt-7 flex max-w-3xl flex-wrap justify-center gap-2">
          {['3× pre-move retry', 'No retry mid-drive', 'Tool off on every exit', '1 hover scan → all screws'].map((t) => (
            <li key={t} className="mono border border-ink px-3 py-1.5 text-[0.72rem] leading-none">{t}</li>
          ))}
        </ul>
      </Reveal>
    </Wrap>
    </section>
  )
}
