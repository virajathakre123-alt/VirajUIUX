import { PORTRAIT } from '@/data/site'
import Image from 'next/image'

export default function IntroductionSection() {
  return (
    <section id="about" className="intro" aria-label="About">
      <div className="in">
        <Image src={PORTRAIT} alt="Viraj Thakre" width={1254} height={1254} sizes="(max-width: 700px) 150px, 220px" quality={75} loading="lazy" />
        <p>I&apos;m Viraj Thakre — a UI/UX and Product Designer who thinks beyond the pixels.</p>
        <p>I turn complex workflows into intuitive digital experiences, combining UX research, interaction design, visual systems, and frontend development to bridge the gap between how products look, how they work, and how people experience them.</p>
        <p>From early concepts to interactive prototypes and responsive interfaces, I bring clarity to complexity — one thoughtful design decision at a time.</p>
      </div>
    </section>
  )
}
