import { asset } from '../../data.js'

// Markers in the photo's own pixel space (369 × 533).
const MARKS = [
  [111, 101, '1'], [103, 272, '2'], [122, 332, '3'], [221, 149, '4'], [129, 424, '5'],
]
const LEGEND = [
  ['1', 'Atlas Copco screwdriver', 'Open Protocol over TCP'],
  ['2', 'ZED X Mini wrist camera', '1920 × 1200 color and depth'],
  ['3', 'Hex bit', '4.06 mm across flats, 93 mm long'],
  ['4', 'Standard Bots RO1', 'six joints, streamed at 200 Hz'],
  ['5', 'Part and M4 screws', 'set down at an unknown pose'],
]

export default function CellPhoto() {
  return (
    <figure className="border border-ink bg-white">
      <div className="relative">
        <img src={asset('img/cell.jpg')} alt="The robot cell: a Standard Bots RO1 arm with an Atlas Copco screwdriver and a ZED X Mini camera on the flange, above a part on the table"
          width="369" height="533" loading="lazy" decoding="async" className="block h-auto w-full" />
        <svg viewBox="0 0 369 533" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {MARKS.map(([x, y, n]) => (
            <g key={n}>
              <circle cx={x} cy={y} r="11" fill="#f0660a" stroke="#fff" strokeWidth="2.5" />
              <text x={x} y={y + 4.5} textAnchor="middle" fill="#0b0b0c"
                style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{n}</text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="border-t border-ink">
        <ul>
          {LEGEND.map(([n, k, v], i) => (
            <li key={n} className={`grid grid-cols-[1.6rem_1fr] gap-2 px-3 py-2 ${i ? 'border-t border-ink/15' : ''}`}>
              <span className="mono font-semibold text-orange-deep">{n}</span>
              <span><span className="text-[0.9rem] font-semibold">{k}</span><span className="mono ml-2 text-ink-soft">{v}</span></span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  )
}
