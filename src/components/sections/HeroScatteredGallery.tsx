'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { gsap } from '@/lib/gsap'
import { HERO, SITE } from '@/data/site'

/** Pinned hero: cards load in as a stack, scatter to the edges (phase 1), then drift out of frame (phase 2), scrubbed to scroll. */
export default function HeroSection() {
  const root = useRef<HTMLElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const name = useRef<HTMLHeadingElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const introStates = useRef<(HTMLDivElement | null)[]>([])
  const [introComplete, setIntroComplete] = useState(false)

  useEffect(() => {
    const layer = intro.current
    const states = introStates.current.filter((state): state is HTMLDivElement => state !== null)
    if (!layer || states.length === 0) return

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: reduce)', () => setIntroComplete(true))
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({ onComplete: () => setIntroComplete(true) })
      gsap.set(states, { xPercent: -50, yPercent: -50, autoAlpha: 0, y: 14, scale: 0.96 })

      states.forEach((state, index) => {
        const start = index * 0.42
        timeline.fromTo(state,
          { autoAlpha: 0, y: 14, scale: 0.96 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.18, ease: 'power3.out', immediateRender: false },
          start,
        )
        if (index < states.length - 1) {
          timeline.to(state, { autoAlpha: 0, y: -10, duration: 0.14, ease: 'power2.in' }, start + 0.28)
        } else {
          timeline.to(layer, { autoAlpha: 0, duration: 0.38, ease: 'power2.inOut' }, start + 0.82)
        }
      })

      return () => timeline.kill()
    })

    return () => mm.revert()
  }, [])

  useEffect(() => {
    const els = cards.current.filter((c): c is HTMLDivElement => !!c)
    const vw = (n: number) => () => (n * window.innerWidth) / 100
    const vh = (n: number) => () => (n * window.innerHeight) / 100
    gsap.set(els, { xPercent: -50, yPercent: -50, left: '50%', top: '50%', x: (i: number) => (i - 4.5) * 5, y: (i: number) => ((i % 3) - 1) * 6, rotation: (i: number) => ((i * 53) % 24) - 12 })
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(els.map((c) => c.firstChild), { opacity: 0, scale: 0.92, duration: 0.9, stagger: 0.07, ease: 'power3.out', delay: 0.15 })
      gsap.from(name.current, { opacity: 0, duration: 0.8, delay: 0.1 })
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: '+=320%', pin: true, scrub: 1, invalidateOnRefresh: true } })
      HERO.forEach((d, i) => {
        tl.to(els[i], { x: vw(d.tx), y: vh(d.ty), rotation: ((i * 29) % 30) - 15, duration: 0.45, ease: 'power2.out' }, i * 0.025)
        tl.fromTo(els[i], { x: vw(d.tx), y: vh(d.ty) }, { x: vw(d.tx * d.k), y: vh(d.ty * d.k), duration: 0.5, ease: 'power1.in', immediateRender: false }, 0.6 + i * 0.015)
      })
      tl.to(name.current, { yPercent: -180, opacity: 0, duration: 0.35, ease: 'power1.in' }, 0.9)
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      HERO.forEach((d, i) => gsap.set(els[i], { x: vw(d.tx), y: vh(d.ty), rotation: ((i * 29) % 30) - 15 }))
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="top" ref={root} className="hero" aria-label={SITE.name}>
      {!introComplete && (
        <div ref={intro} className="heroIntro" aria-hidden="true">
          <div className="state state1" ref={(element) => { introStates.current[0] = element }}>Viraj Thakare</div>
          <div className="state state2" ref={(element) => { introStates.current[1] = element }}>विराज ठाकरे</div>
          <div className="state state3" ref={(element) => { introStates.current[2] = element }}>UI/UX DESIGNER</div>
          <div className="state state4" ref={(element) => { introStates.current[3] = element }}>PRODUCT DESIGNER</div>
          <div className="state state5" ref={(element) => { introStates.current[4] = element }}>वि-राज</div>
          <div className="state state6" ref={(element) => { introStates.current[5] = element }}>Viraj Thakare</div>
          <div className="state finalState" ref={(element) => { introStates.current[6] = element }}>
            <div className="name">{SITE.name}</div>
            <div className="role">{SITE.role}</div>
          </div>
        </div>
      )}
      <h1 ref={name} className="name">{SITE.name}</h1>
      <div className="deck">
        {HERO.map((d, i) => (
          <div key={i} ref={(el) => { cards.current[i] = el }} className="c" style={{ ['--w' as string]: d.w, aspectRatio: d.ratio }}>
            <Image src={d.src} alt="" fill sizes="(max-width: 700px) 22vw, 16vw" quality={75} />
          </div>
        ))}
      </div>
    </section>
  )
}
