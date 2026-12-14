import { useRef } from 'react'
import { smooth, useClock } from './useClock.js'

const PHASES = [
  [0, 0.26, 'Approach'],
  [0.26, 0.42, 'Drive'],
  [0.42, 0.86, 'Engage'],
  [0.86, 1, 'Retract'],
]

const MM = 3.6            // px per mm
const FACE = 236          // y of the part's top face
const HEAD_MM = 5         // head thickness
const START_GAP = 24      // mm between bit tip and head at the start of a cycle
const END_GAP = 30        // mm after the retract
const APPROACH_GAP = 4    // mm above the head: the arm stops here and the tool starts

/** One drive cycle, 0 → 1. */
function driveState(p) {
  const approach = smooth(p / 0.24)                               // 24 mm -> 4 mm above the head
  const engage = p < 0.30 ? 0 : smooth((p - 0.30) / 0.12)         // 4 mm -> into the recess
  const drive = p < 0.42 ? 0 : smooth((p - 0.42) / 0.44)
  const retract = p < 0.86 ? 0 : smooth((p - 0.86) / 0.14)
  const proud = 9 * (1 - drive)
  const gap = retract > 0 ? END_GAP * retract
    : (START_GAP - (START_GAP - APPROACH_GAP) * approach) * (1 - engage)
  const spinning = p >= 0.26 && p < 0.88                          // spins up at 4 mm, before engaging
  const turn = spinning ? (p - 0.26) * 34 : 0
  const torque = drive > 0.82 ? 0.02 + 0.08 * smooth((drive - 0.82) / 0.18) : 0.02 * drive
  return { proud, gap, spinning, turn, torque }
}

/** Side view of the bit driving a screw: approach, engagement, the −z drive, then retract. */
export default function ScrewDriveSide() {
  const ref = useRef(null)
  const t = useClock(ref)
  const p = (t / 7) % 1
  const s = driveState(p)
  const phase = PHASES.find(([a, b]) => p >= a && p < b) || PHASES[3]

  const headH = HEAD_MM * MM
  const headTop = FACE - s.proud * MM - headH
  const bitTip = headTop - s.gap * MM
  const shankTop = headTop + headH

  return (
    <svg ref={ref} viewBox="0 0 340 346" className="h-auto w-full" role="img"
      aria-label="Side view of a screwdriver bit approaching a screw, engaging the drive, driving it down and retracting">
      <defs>
        <linearGradient id="sdSteel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6f7886" /><stop offset="0.3" stopColor="#f1f5f9" />
          <stop offset="0.55" stopColor="#c2cad4" /><stop offset="1" stopColor="#737c8a" />
        </linearGradient>
        <pattern id="sdHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" strokeWidth="1" />
        </pattern>
        <clipPath id="sdHole"><rect x="110" y={shankTop} width="52" height="90" /></clipPath>
      </defs>
      <style>{`.sd-l{font:600 11px var(--font-mono);fill:#0b0b0c;letter-spacing:.08em}.sd-n{font:10px var(--font-mono);fill:#3d3f45}`}</style>

      <text x="0" y="12" className="sd-l">SIDE VIEW</text>

      {/* part, cut through the tapped hole */}
      <rect x="16" y={FACE} width="216" height="64" fill="url(#sdHatch)" stroke="#0b0b0c" />
      <rect x="110" y={FACE} width="52" height="64" fill="#fff" stroke="#0b0b0c" />
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} stroke="#0b0b0c" strokeOpacity="0.55" fill="none">
          <path d={`M110 ${FACE + 8 + i * 7} l-6 3.5 l6 3.5`} />
          <path d={`M162 ${FACE + 8 + i * 7} l6 3.5 l-6 3.5`} />
        </g>
      ))}
      <line x1="16" y1={FACE} x2="232" y2={FACE} stroke="#0b0b0c" strokeDasharray="3 3" strokeOpacity="0.5" />

      {/* screw */}
      <g clipPath="url(#sdHole)">
        <rect x="118" y={shankTop} width="36" height="86" fill="url(#sdSteel)" stroke="#0b0b0c" strokeWidth="0.8" />
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M118 ${shankTop + ((i * 7 + s.turn * 7) % 84)} L154 ${shankTop + ((i * 7 + s.turn * 7) % 84) + 4}`}
            stroke="#0b0b0c" strokeOpacity="0.5" />
        ))}
      </g>
      <rect x="100" y={headTop} width="72" height={headH} rx="2" fill="url(#sdSteel)" stroke="#0b0b0c" />
      <rect x="126" y={headTop} width="20" height="5" fill="#0b0b0c" />

      {/* bit and driver */}
      <g>
        <rect x="106" y={bitTip - 98} width="60" height="8" fill="#2b2f36" />
        <rect x="112" y={bitTip - 90} width="48" height="56" rx="2" fill="#0b0b0c" />
        <rect x="128" y={bitTip - 34} width="16" height="34" fill="url(#sdSteel)" stroke="#0b0b0c" strokeWidth="0.7" />
      </g>
      {s.spinning && [0, 1, 2].map((k) => {
        const w = 30 + k * 8                              // wraps the silver shaft, clear of the black body
        return (
          <path key={k} d={`M${136 - w / 2} ${bitTip - 28 + k * 9} a ${w / 2} 5 0 0 0 ${w} 0`} fill="none"
            stroke="#f0660a" strokeOpacity={0.9 - k * 0.22} strokeDasharray="5 4" strokeDashoffset={-s.turn * 9} />
        )
      })}

      {/* gap between bit tip and head */}
      {s.gap > 1 ? (
        <>
          <g stroke="#f0660a" strokeWidth="1">
            <line x1="178" y1={bitTip} x2="208" y2={bitTip} /><line x1="178" y1={headTop} x2="208" y2={headTop} />
            <line x1="202" y1={bitTip} x2="202" y2={headTop} />
          </g>
          <text x="210" y={(bitTip + headTop) / 2 + 3} className="sd-n" fill="#b84a00">{s.gap.toFixed(0)} mm</text>
        </>
      ) : (
        <text x="178" y={headTop + 4} className="sd-n" fill="#b84a00">bit in the drive</text>
      )}

      {s.spinning && s.gap > 1 && s.gap < 6 && (
        <text x="96" y={bitTip - 6} textAnchor="end" className="sd-n" fill="#b84a00">tool starts</text>
      )}

      {/* readout */}
      <g transform="translate(248 0)">
        <text x="0" y="40" className="sd-n">tool</text>
        <text x="0" y="56" className="sd-l">{s.spinning ? '100 rpm' : 'off'}</text>
        <text x="0" y="86" className="sd-n">torque</text>
        <rect x="0" y="94" width="76" height="7" fill="#e2e8f0" stroke="#0b0b0c" strokeWidth="0.6" />
        <rect x="0" y="94" width={76 * Math.min(1, s.torque / 0.1)} height="7" fill="#f0660a" />
        <text x="0" y="116" className="sd-l">{s.torque.toFixed(2)} Nm</text>
        <text x="0" y="146" className="sd-n">head</text>
        <text x="0" y="162" className="sd-l">{s.proud < 0.4 ? 'seated' : `${s.proud.toFixed(1)} mm up`}</text>
      </g>

      {/* phase strip */}
      <g transform="translate(0 330)">
        {PHASES.map(([a, b, name], i) => (
          <g key={name} transform={`translate(${i * 86} 0)`}>
            <rect x="0" y="-8" width="76" height="3" fill={p >= a ? '#f0660a' : '#e2e8f0'} />
            <text x="0" y="6" className="sd-n" fill={phase[2] === name ? '#0b0b0c' : '#9aa1ab'}>{name}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}
