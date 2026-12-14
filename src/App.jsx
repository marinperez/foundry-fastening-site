import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Intro from './components/Intro.jsx'
import Design from './components/Design.jsx'
import Implementation from './components/Implementation.jsx'
import Results from './components/Results.jsx'
import Conclusion from './components/Conclusion.jsx'
import Team from './components/Team.jsx'
import Materials from './components/Materials.jsx'

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Design />
        <Implementation />
        <Results />
        <Conclusion />
        <Team />
        <Materials />
      </main>
      <footer className="border-t border-ink bg-ink py-8 text-white">
        <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-2 px-5 sm:flex-row sm:px-8">
          <p className="font-semibold">Foundry Fastening</p>
          <p className="mono opacity-70">MECHENG 206A · Team 31 · UC Berkeley · Fall 2026</p>
        </div>
      </footer>
    </>
  )
}
