import { useEffect, useRef, useState } from 'react'
import { asset } from '../data.js'

const RATES = [1, 0.5, 0.25]

/** Muted looping clip with real play/pause, scrub and 1× / 0.5× / 0.25× speed. Starting one pauses the others. */
export default function VideoPlayer({ src, title, note, ratio = '9/16', file }) {
  const v = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(1)
  const [prog, setProg] = useState(0)
  const [dur, setDur] = useState(0)

  useEffect(() => {
    const el = v.current
    const others = (e) => { if (e.detail !== el && !el.paused) el.pause() }
    window.addEventListener('ff-play', others)
    return () => window.removeEventListener('ff-play', others)
  }, [])
  useEffect(() => { if (v.current) v.current.playbackRate = rate }, [rate])

  const toggle = () => {
    const el = v.current
    if (el.paused) { window.dispatchEvent(new CustomEvent('ff-play', { detail: el })); el.play() } else el.pause()
  }
  const seek = (e) => {
    const r = e.currentTarget.getBoundingClientRect(), k = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    if (v.current.duration) v.current.currentTime = k * v.current.duration
  }
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

  return (
    <figure className="flex flex-col border border-ink bg-white">
      <div className="relative bg-ink" style={{ aspectRatio: ratio }}>
        <video ref={v} src={asset(`videos/${src}.mp4`)} poster={asset(`videos/${src}.jpg`)} playsInline muted loop preload="metadata"
          className="absolute inset-0 h-full w-full object-cover" onClick={toggle}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onLoadedMetadata={(e) => { setDur(e.currentTarget.duration); e.currentTarget.playbackRate = rate }}
          onTimeUpdate={(e) => setProg(e.currentTarget.currentTime / (e.currentTarget.duration || 1))} aria-label={title} />
        {rate !== 1 && <span className="mono absolute left-2 top-2 bg-orange px-1.5 py-0.5">{rate}×</span>}
        {!playing && (
          <button onClick={toggle} aria-label={`Play ${title}`} className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-14 w-14 items-center justify-center border border-ink bg-orange text-xl transition-transform duration-200 hover:scale-105">▶</span>
          </button>
        )}
      </div>
      <div className="h-1.5 cursor-pointer bg-silver" onClick={seek} role="slider" aria-label={`Seek ${title}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(prog * 100)} tabIndex={0}
        onKeyDown={(e) => { if (!v.current.duration) return; if (e.key === 'ArrowRight') v.current.currentTime += 2; if (e.key === 'ArrowLeft') v.current.currentTime -= 2 }}>
        <div className="h-full bg-ink" style={{ width: `${prog * 100}%` }} />
      </div>
      <div className="flex items-stretch border-t border-ink">
        <button onClick={toggle} className="mono w-16 border-r border-ink py-2 transition-colors duration-200 hover:bg-orange" aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
        <div className="flex flex-1" role="group" aria-label="Playback speed">
          {RATES.map((r) => (
            <button key={r} onClick={() => setRate(r)} aria-pressed={rate === r}
              className={`mono flex-1 border-r border-ink py-2 transition-colors duration-200 last:border-r-0 ${rate === r ? 'bg-ink text-white' : 'hover:bg-silver'}`}>{r}×</button>
          ))}
        </div>
        <span className="mono tnum hidden items-center border-l border-ink px-2 sm:flex">{fmt(prog * dur)}</span>
      </div>
      <figcaption className="border-t border-ink p-3">
        <p className="font-semibold leading-snug">{title}</p>
        {note && <p className="mt-1 text-sm text-ink-soft">{note}</p>}
        {file && <p className="mono mt-2 opacity-60">{file}</p>}
      </figcaption>
    </figure>
  )
}
