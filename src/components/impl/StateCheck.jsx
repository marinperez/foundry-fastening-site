import { asset } from '../../data.js'
import { Code, Fact, Reveal } from '../ui.jsx'

const STEPS = [
  ['Two views', 'The arm takes two photos from poses about 90 mm apart along the image x axis.'],
  ['Match the heads', 'Each head-top center is found in both images with the cell’s own detector and paired by position.'],
  ['Triangulate', 'Intersecting the two lines of sight uses parallax to find each head’s height without relying on depth.'],
  ['Compare', 'Each head is measured against the two lowest heads. More than 0.9 mm above them is reported as proud.'],
]

export default function StateCheck() {
  return (
    <div>
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <h4 className="text-2xl font-semibold tracking-[-0.02em]">Stereo parallax measures small screw heads better than depth.</h4>
          <p className="mt-3 text-ink-soft">The ZED depth image reads a 5.0 mm screw head as only 0.5 to 1.5 mm tall, so we estimate head height from two angled views instead. We added this check after driving worked to answer a new question: which screws on a finished part are still not seated all the way down?</p>
          <ol className="mt-5 border-t border-ink">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.2rem_1fr] gap-3 border-b border-ink/20 py-3">
                <span className="mono opacity-60">{String(i + 1).padStart(2, '0')}</span>
                <span><span className="font-semibold">{t}</span><span className="mt-0.5 block text-[0.95rem] text-ink-soft">{d}</span></span>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal className="lg:col-span-6" delay={0.05}>
          <div className="grid gap-5 sm:grid-cols-2">
            <figure className="flex flex-col border border-ink bg-white">
              <img src={asset('img/screws-vs-holes.jpg')} alt="The part seen from above with four positions labeled: one empty hole H1 and three screws S2, S3 and S4"
                width="297" height="275" loading="lazy" decoding="async" className="block aspect-[14/11] w-full object-cover" />
              <figcaption className="mt-auto border-t border-ink p-3">
                <p className="text-[0.9rem] font-semibold">Screws vs holes</p>
                <p className="mono mt-1 text-ink-soft">H1 empty · S2–S4 screws</p>
              </figcaption>
            </figure>
            <figure className="flex flex-col border border-ink bg-white">
              <img src={asset('img/proud-seated.jpg')} alt="The part seen from the side: two screws sitting flush and one standing proud of the surface"
                width="280" height="183" loading="lazy" decoding="async" className="block aspect-[14/11] w-full object-cover" />
              <figcaption className="mt-auto border-t border-ink p-3">
                <p className="text-[0.9rem] font-semibold">Proud vs seated</p>
                <p className="mono mt-1 text-ink-soft">0.9 mm threshold</p>
              </figcaption>
            </figure>
          </div>
          <div className="mt-5">
            <Fact k="Threshold" v="0.9 mm" />
            <Fact k="Raised 1.0 / 2.1 / 2.2 mm (calipers)" v="read 1.14 / 1.74–2.24 mm" />
            <Fact k="Every seated head" v="≤ 0.66 mm" />
            <Fact k="Test states" v="5 of 5 correct" note="20 heads on one part, including the part moved 3–5 cm and turned." />
            <Fact k="Drives only the proud screws" v="screw_cell --proud" />
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-14 grid gap-8 border border-ink p-5 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">On the robot</p>
          <h4 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">State classification works, but not reliably yet.</h4>
          <p className="mt-3 text-ink-soft">Of seven runs with the side views, three found the proud screw, skipped the rest and drove it to an OK result. Four drove nothing at all: twice a side view mistook a screw for an empty hole, and twice the two lowest heads disagreed by more than the 0.8 mm the reference allows. No run ever drove the wrong screw.</p>
        </div>
        <div className="lg:col-span-7">
          <p className="eyebrow">Limitations and caveats</p>
          <ul className="mt-3">
            {[['Needs two seated screws', 'The reference is the two lowest heads, so three or four raised at once is untested and can read as seated.'],
              ['Rough check, not exact height', 'Small rises around 1 mm sit close to the ~0.5 mm noise floor and readings can be off by up to 0.9 mm, so it flags proud screws rather than measuring exact height.'],
              ['Gets coarser farther away', 'Pixel size grows with distance (0.44 mm per pixel at 0.34 m vs. 0.77 mm per pixel at 0.45 m), so higher view poses lower accuracy.']].map(([k, v]) => (
              <li key={k} className="border-t border-ink/20 py-2.5">
                <p className="text-[0.95rem] font-semibold">{k}</p>
                <p className="mt-0.5 text-[0.92rem] text-ink-soft">{v}</p>
              </li>
            ))}
          </ul>
          <p className="mono mt-4 text-ink-soft">seat_check.py · verify_run.py · screw_cell --proud</p>
        </div>
      </Reveal>
    </div>
  )
}
