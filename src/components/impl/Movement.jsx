import { useEffect, useRef, useState } from 'react'
import { Code, Fact, Reveal } from '../ui.jsx'
import { smooth } from '../useClock.js'

const PHASES = [
  ['Approach', 0, 0.42, 'Joint move over the screw at hover (tip 100 mm up), straight down at 20 mm/s to 20 mm, centered on the head under 0.3 mm, then 2 mm/s down to 4 mm, watched by the tracker.'],
  ['Bit engagement', 0.42, 0.56, 'The arm holds still while the driver spins up for 1 s, then the bit drops into the hex drive.'],
  ['−z torque drive', 0.56, 1, 'Feed at 1.2 mm/s (0.7 mm pitch × 100 rpm ÷ 60) until the Power Focus reports its result; 18 mm is the backstop. Tool off, straight up 50 mm, back to hover.'],
]

const MM = 5.2
const FACE = 300
const BOT = 390                                                      // bottom of the hatched part
const SHANK = BOT - FACE                                             // the screw never reaches past it

function Stage({ p }) {
  const approach = smooth(p / 0.40)                                  // 18 mm -> 4 mm above the head
  const seat = p < 0.50 ? 0 : smooth((p - 0.50) / 0.06)              // 4 mm -> into the recess
  const drive = p < 0.56 ? 0 : smooth((p - 0.56) / 0.4)
  const retract = p < 0.94 ? 0 : smooth((p - 0.94) / 0.06)
  const proud = 9 * (1 - drive)
  const gap = retract > 0 ? 24 * retract : (18 - 14 * approach) * (1 - seat)
  const spinning = p > 0.44 && p < 0.98                              // 1 s spin-up at 4 mm, before engaging
  const turn = spinning ? (p - 0.44) * 900 : 0
  const torque = drive > 0.8 ? 0.02 + 0.08 * smooth((drive - 0.8) / 0.2) : 0.02 * drive

  const headH = 5 * MM
  const headTop = FACE - proud * MM - headH
  const bitTip = headTop - gap * MM
  const shankTop = headTop + headH

  return (
    <svg viewBox="0 0 760 452" className="h-auto w-full" role="img"
      aria-label="Side view: the driver approaches the screw, the bit engages the drive and feeds down until the controller reports its torque">
      <defs>
        <linearGradient id="mvSteel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6f7886" /><stop offset="0.3" stopColor="#f1f5f9" />
          <stop offset="0.55" stopColor="#c2cad4" /><stop offset="1" stopColor="#737c8a" />
        </linearGradient>
        <pattern id="mvHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="9" stroke="#94a3b8" strokeWidth="1" />
        </pattern>
        <clipPath id="mvHole"><rect x="210" y={shankTop} width="60" height={SHANK} /></clipPath>
      </defs>
      <style>{`.mv-l{font:600 12px var(--font-mono);fill:#0b0b0c;letter-spacing:.06em}.mv-n{font:11px var(--font-mono);fill:#3d3f45}`}</style>

      {/* part */}
      <rect x="60" y={FACE} width="360" height="90" fill="url(#mvHatch)" stroke="#0b0b0c" />
      <rect x="210" y={FACE} width="60" height="90" fill="#fff" stroke="#0b0b0c" />
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={i} stroke="#0b0b0c" strokeOpacity="0.55" fill="none">
          <path d={`M210 ${FACE + 10 + i * 9} l-7 4.5 l7 4.5`} />
          <path d={`M270 ${FACE + 10 + i * 9} l7 4.5 l-7 4.5`} />
        </g>
      ))}
      <line x1="60" y1={FACE} x2="420" y2={FACE} stroke="#0b0b0c" strokeDasharray="4 4" strokeOpacity="0.5" />

      {/* screw */}
      <g clipPath="url(#mvHole)">
        <rect x="217" y={shankTop} width="46" height={SHANK} fill="url(#mvSteel)" stroke="#0b0b0c" strokeWidth="0.9" />
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={`M217 ${shankTop + ((i * 9 + turn * 0.1) % (SHANK - 5))} L263 ${shankTop + ((i * 9 + turn * 0.1) % (SHANK - 5)) + 5}`}
            stroke="#0b0b0c" strokeOpacity="0.5" />
        ))}
      </g>
      <rect x="194" y={headTop} width="92" height={headH} rx="3" fill="url(#mvSteel)" stroke="#0b0b0c" />
      <rect x="228" y={headTop} width="24" height="7" fill="#0b0b0c" />

      {/* driver */}
      <g>
        <rect x="198" y={bitTip - 124} width="84" height="12" rx="2" fill="#2b2f36" />
        <rect x="206" y={bitTip - 112} width="68" height="70" rx="3" fill="#0b0b0c" />
        <rect x="214" y={bitTip - 104} width="52" height="9" fill="#3a3f47" />
        <rect x="229" y={bitTip - 44} width="22" height="44" fill="url(#mvSteel)" stroke="#0b0b0c" strokeWidth="0.8" />
      </g>
      {spinning && [0, 1, 2].map((k) => {
        const w = 40 + k * 11                             // wraps the silver shaft, clear of the black body
        return (
          <path key={k} d={`M${240 - w / 2} ${bitTip - 36 + k * 12} a ${w / 2} 7 0 0 0 ${w} 0`} fill="none"
            stroke="#f0660a" strokeOpacity={0.9 - k * 0.22} strokeDasharray="6 5" strokeDashoffset={-turn / 5} />
        )
      })}

      {/* gap */}
      {gap > 1 ? (
        <>
          <g stroke="#f0660a" strokeWidth="1.2">
            <line x1="300" y1={bitTip} x2="344" y2={bitTip} /><line x1="300" y1={headTop} x2="344" y2={headTop} />
            <line x1="336" y1={bitTip} x2="336" y2={headTop} />
          </g>
          <text x="350" y={(bitTip + headTop) / 2 + 4} className="mv-n" fill="#b84a00">{gap.toFixed(0)} mm</text>
        </>
      ) : (
        <text x="300" y={headTop + 5} className="mv-n" fill="#b84a00">bit in the drive</text>
      )}

      {/* readout */}
      <g transform="translate(520 0)">
        <text x="0" y="40" className="mv-n">tool</text><text x="0" y="60" className="mv-l">{spinning ? '100 rpm · cw' : 'off'}</text>
        <text x="0" y="98" className="mv-n">feed</text><text x="0" y="118" className="mv-l">{p > 0.56 && p < 0.94 ? '1.2 mm/s' : '—'}</text>
        <text x="0" y="156" className="mv-n">torque</text>
        <rect x="0" y="166" width="150" height="9" fill="#e2e8f0" stroke="#0b0b0c" strokeWidth="0.7" />
        <rect x="0" y="166" width={150 * Math.min(1, torque / 0.1)} height="9" fill="#f0660a" />
        <text x="0" y="192" className="mv-l">{torque.toFixed(2)} Nm</text>
        <text x="0" y="230" className="mv-n">head</text><text x="0" y="250" className="mv-l">{proud < 0.4 ? 'seated' : `${proud.toFixed(1)} mm up`}</text>
        {p > 0.93 && <text x="0" y="288" className="mv-l" fill="#b84a00">result OK · MID 0061</text>}
      </g>

      {/* phases */}
      <g transform="translate(60 436)">
        {PHASES.map(([name, a], i) => (
          <g key={name} transform={`translate(${i * 190} 0)`}>
            <rect x="0" y="-9" width="170" height="3" fill={p >= a ? '#f0660a' : '#e2e8f0'} />
            <text x="0" y="6" className="mv-n" fill={p >= a && p < PHASES[i][2] ? '#0b0b0c' : '#9aa1ab'}>{name}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}

export default function Movement() {
  const [p, setP] = useState(0)
  const [playing, setPlaying] = useState(false)
  const raf = useRef(0)
  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    const step = (now) => {
      const dt = (now - last) / 1000; last = now
      setP((v) => { const n = v + dt / 10; if (n >= 1) { setPlaying(false); return 1 } return n })
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [playing])
  const phase = PHASES.findIndex(([, a, b]) => p >= a && p < b + (b === 1 ? 0.01 : 0))

  return (
    <div>
      <Reveal className="border border-ink">
        <div className="flex flex-wrap items-center gap-3 border-b border-ink p-3">
          <button onClick={() => { if (p >= 1) setP(0); setPlaying(!playing) }}
            className="mono flex h-9 items-center border border-ink bg-orange px-4 transition-transform duration-200 active:scale-95">
            {playing ? 'Pause' : p >= 1 ? 'Replay' : 'Play'}
          </button>
          <div className="seg" role="group" aria-label="Phase">
            {PHASES.map(([name, a], i) => (
              <button key={name} aria-pressed={phase === i} onClick={() => { setPlaying(false); setP(a + 0.001) }}>
                <span className="opacity-60">{i + 1}</span> {name}
              </button>
            ))}
          </div>
          <label className="flex min-w-[180px] flex-1 items-center gap-3">
            <span className="mono">scrub</span>
            <input type="range" min="0" max="1000" value={Math.round(p * 1000)} onChange={(e) => { setPlaying(false); setP(e.target.value / 1000) }}
              className="w-full" aria-label="Scrub the sequence" />
          </label>
        </div>
        <div className="bg-paper p-2 sm:p-5"><Stage p={p} /></div>
        <p className="border-t border-ink p-3 text-[0.95rem] text-ink-soft">
          <span className="mono mr-2 text-ink">{PHASES[Math.max(0, phase)][0]}</span>{PHASES[Math.max(0, phase)][3]}
        </p>
      </Reveal>

      <Reveal className="mt-14 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h4 className="text-2xl font-semibold tracking-[-0.02em]">Execution: one session, 200 Hz</h4>
          <p className="mt-3 text-ink-soft">Two controllers run the cell. The Standard Bots RO1 external-control API streams joint targets at 200 Hz, and the Atlas Copco Power Focus drives the screwdriver over Open Protocol: <Code>MID 0043</Code> and <Code>MID 0224</Code> start the tool, <Code>MID 0061</Code> carries the tightening result that stops the feed, and <Code>MID 0042</Code> disables it. One external-control session stays open for the whole run, so the arm is held, and still streamed, while the computer finds the part or waits on the screwdriver. Anything that could block (sockets, image processing, pauses) runs off the streaming thread: two runs failed with “joint feedback from the arm stopped” before that rule existed. Measured gaps afterwards: ≤ 7 ms while waiting, ≤ 64 ms once during planning. Image work later moved into its own process (<Code>vision_process.py</Code>), which cut a detection from 1.5 s to 0.8 s.</p>
        </div>
        <div className="lg:col-span-6">
          <Fact k="Home move" v="0.2 rad/s" note="Refused if any joint would turn more than 200°." />
          <Fact k="Down to 20 mm" v="20 mm/s" />
          <Fact k="20 → 4 mm" v="2 mm/s" />
          <Fact k="Feed while driving" v="1.2 mm/s" />
          <Fact k="Retract" v="50 mm at 20 mm/s" />
          <Fact k="Order" v="cross · random (any part)" />
        </div>
      </Reveal>
    </div>
  )
}
