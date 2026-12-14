import { useState } from 'react'
import { asset, TEAM } from '../data.js'
import { Reveal, SectionHead, Wrap } from './ui.jsx'

/** Shows public/img/team/<name>.jpg once it exists; until then, the placeholder. */
function Portrait({ m }) {
  const [ok, setOk] = useState(true)
  if (m.photo && ok) return (
    <img src={asset(m.photo)} alt={m.name} loading="lazy" decoding="async" onError={() => setOk(false)}
      className="block aspect-[4/5] w-full border border-ink object-cover" />
  )
  return (
    <div className="chrome-fill relative flex aspect-[4/5] items-end justify-between border border-ink p-2">
      <span className="mono">photo · 4:5</span>
      <span className="text-3xl font-semibold tracking-[-0.04em] opacity-30">{m.short}</span>
    </div>
  )
}

export default function Team() {
  return (
    <section id="team" className="bg-paper py-24 sm:py-32">
      <Wrap>
        <SectionHead index="06" label="Team" title="Team 31" lead="Five Mechanical Engineering graduate students at UC Berkeley." />
        <div className="mt-14 grid border-t border-ink sm:grid-cols-2 lg:grid-cols-5">
          {TEAM.map((m, i) => (
            <Reveal key={m.name} delay={(i % 5) * 0.03} className={`border-b border-ink py-6 sm:px-5 ${i % 2 ? 'sm:border-l' : ''} lg:border-l ${i === 0 ? 'lg:border-l-0 lg:pl-0' : ''} ${i % 5 === 0 ? 'sm:pl-0' : ''}`}>
              <Portrait m={m} />
              <h3 className="mt-4 text-xl font-semibold leading-tight tracking-[-0.01em]">{m.name}</h3>
              <p className="mono mt-1 text-orange-deep">{m.role}</p>
              <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-soft">{m.bio}</p>
              <a href={`mailto:${m.email}`} className="mono link-u mt-3 inline-block break-all">{m.email}</a>
            </Reveal>
          ))}
        </div>
      </Wrap>
    </section>
  )
}
