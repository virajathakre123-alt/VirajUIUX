import { PORTRAIT } from '@/data/site'

export default function IntroductionSection() {
  return (
    <section id="about" className="intro" aria-label="About">
      <div className="in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PORTRAIT} alt="Viraj Thakre" />
        <p>I&apos;m Viraj Thakre — a UI/UX and Product Designer who thinks beyond the pixels.</p>
        <p>I turn complex workflows into intuitive digital experiences, combining UX research, interaction design, visual systems, and frontend development to bridge the gap between how products look, how they work, and how people experience them.</p>
        <p>From early concepts to interactive prototypes and responsive interfaces, I bring clarity to complexity — one thoughtful design decision at a time.</p>
      </div>
    </section>
  )
}
