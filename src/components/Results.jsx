import VideoPlayer from './VideoPlayer.jsx'
import { Reveal, SectionHead, Wrap } from './ui.jsx'

const METRICS = [
  ['22 / 28', 'screws tightened', 'screw_cell, ring with four M4 screws, 7 runs on the night of 10–11 Dec; three runs were 4 / 4.'],
  ['15 / 18', 'screws tightened', 'screw_anything, printed tops of other shapes, 6 runs on 11 Dec; the last three were 2 / 2, 4 / 4 and 3 / 3.'],
  ['0.01–0.14 mm', 'final centering', 'Bit over the head at 4 mm, reached in 1–4 s (tracker reading).'],
  ['6–17 s', 'tool time per screw', 'From driver start to the controller’s result at ~100 rpm.'],
  ['0.10 Nm', 'torque target', 'Lowered from 0.20 Nm because the part is not clamped.'],
  ['5 / 5', 'seating-check states', 'Proud screws flagged at a 0.9 mm threshold, no false alarms.'],
]

export default function Results() {
  return (
    <section id="results" className="bg-orange py-24 text-ink sm:py-32">
      <Wrap>
        <SectionHead dark index="04" label="Results" title="Watch it work"
          lead="Every clip is the real cell. Use 0.5× or 0.25× to watch the bit find the drive." />

        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <Reveal className="mx-auto w-full max-w-[380px] lg:col-span-4">
            <VideoPlayer src="circle11" title="Baseline screw_cell run" note="The original screw_cell sequence on the ring: find the part, find the four heads, drive each in cross order, return home." file="screw_tightening · screw_cell" />
          </Reveal>
          <Reveal className="lg:col-span-8" delay={0.05}>
            <div className="grid border-t border-ink sm:grid-cols-2">
              {METRICS.map(([v, k, note], i) => (
                <div key={k + v} className={`border-b border-ink py-5 ${i % 2 ? 'sm:border-l sm:pl-6' : 'sm:pr-6'}`}>
                  <p className="tnum text-[clamp(2rem,4vw,3.1rem)] font-semibold leading-none tracking-[-0.04em]" style={{ fontFamily: 'var(--font-mono)' }}>{v}</p>
                  <p className="eyebrow mt-2">{k}</p>
                  <p className="mt-2 text-[0.95rem]">{note}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 max-w-[62ch] text-[0.95rem]">The six screw_cell misses: four screws skipped after three tries, one feed that hit the 18 mm travel limit, and one run stopped when the arm’s feedback dropped. All three screw_anything misses hit the travel limit. Counts are from the robot’s run logs.</p>
          </Reveal>
        </div>

        <Reveal className="mt-16 border-t border-ink pt-6">
          <p className="eyebrow">screw_anything · any flat top, any screw layout</p>
        </Reveal>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Reveal><VideoPlayer src="circle22" title="screw_anything: Circle Pattern" note="Multi-screw circular pattern from screw_anything." file="tighten_anything · screw_anything" /></Reveal>
          <Reveal delay={0.04}><VideoPlayer src="square11" title="screw_anything: Square Pattern" note="Multi-screw square pattern; driven in a random order." file="tighten_anything · screw_anything" /></Reveal>
          <Reveal delay={0.08} className="sm:col-span-2 sm:mx-auto sm:w-1/2 lg:col-span-1 lg:mx-0 lg:w-auto"><VideoPlayer src="hexagon11" title="screw_anything: Hexagon Pattern" note="Multi-screw pattern on a polygonal printed top." file="tighten_anything · screw_anything" /></Reveal>
        </div>

        <Reveal className="mt-16 grid items-start gap-8 border-t border-ink pt-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Screw state classification</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">Seated vs proud, from two views</h3>
            <p className="mt-3 text-[0.95rem]">The arm photographs the part from two poses, triangulates each head and compares it with the two lowest heads. A head more than 0.9 mm high is reported as proud and is the only one driven in <span className="mono">--proud</span> mode.</p>
          </div>
          <div className="lg:col-span-8"><VideoPlayer src="states1" ratio="16/9" title="Screw State Classification" note="Vision classification of screw states (seated vs proud)." file="screw_perception · seat_check" /></div>
        </Reveal>
      </Wrap>
    </section>
  )
}
