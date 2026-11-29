'use client'
import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { ORBIT, STORY } from '@/data/site'

/** Pinned orbit. state.a = ring rotation, state.r = radius multiplier (<1 clustered, >1 leaving), state.o = ring opacity.
 *  Thumbnails sit at x = cos θ·Rx, y = sin θ·Ry and are rotated θ+90° so they follow the tangent. */
export default function ProcessSection() {
  const root = useRef<HTMLElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const thumbs = useRef<(HTMLDivElement | null)[]>([])
  const blocks = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const th = thumbs.current.filter((t): t is HTMLDivElement => !!t)
    const bl = blocks.current.filter((b): b is HTMLDivElement => !!b)
    const state = { a: 0, r: 0.1, o: 0 }
    let Rx = 300, Ry = 200
    const measure = () => {
      const t = copy.current!.getBoundingClientRect(), cw = th[0].offsetWidth
      Rx = Math.min((t.width / 2) * 1.42 + cw * 0.5 + 28, window.innerWidth * 0.52)
      Ry = Math.min((t.height / 2) * 1.42 + cw * 0.6 + 28, window.innerHeight * 0.47)
    }
    const render = () => th.forEach((el, i) => {
      const a = i * ((Math.PI * 2) / th.length) - Math.PI / 2 + state.a
      el.style.opacity = String(state.o)
      el.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * Rx * state.r}px,${Math.sin(a) * Ry * state.r}px) rotate(${(a * 180) / Math.PI + 90}deg) scale(${0.55 + 0.45 * Math.min(state.r, 1)})`
    })
    const onRefresh = () => { measure(); render() }
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(bl, { opacity: 0, y: 24 })
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: '+=300%', pin: true, scrub: 1, invalidateOnRefresh: true } })
      tl.eventCallback('onUpdate', render)
      tl.to(state, { a: Math.PI * 2, duration: 1 }, 0)
      tl.to(state, { r: 1, duration: 0.14, ease: 'power2.out' }, 0).to(state, { o: 1, duration: 0.06 }, 0)
      tl.to(state, { r: 2.1, duration: 0.14, ease: 'power1.in' }, 0.86).to(state, { o: 0, duration: 0.08 }, 0.92)
      tl.to(bl[0], { opacity: 1, y: 0, duration: 0.08 }, 0.02).to(bl[0], { opacity: 0, y: -24, duration: 0.06 }, 0.3)
      tl.fromTo(bl[1], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06, immediateRender: false }, 0.34).to(bl[1], { opacity: 0, y: -24, duration: 0.06 }, 0.63)
      tl.fromTo(bl[2], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06, immediateRender: false }, 0.67)
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      root.current!.classList.add('static')
      return () => root.current?.classList.remove('static')
    })
    ScrollTrigger.addEventListener('refresh', onRefresh)
    measure(); render()
    return () => { ScrollTrigger.removeEventListener('refresh', onRefresh); mm.revert() }
  }, [])

  return (
    <section ref={root} className="orbit" aria-label="What I do, my studies and my process">
      <div className="ring" aria-hidden="true">
        {ORBIT.map((d, i) => (
          <div key={i} ref={(el) => { thumbs.current[i] = el }} className="thumb" style={{ aspectRatio: d.ratio }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.src} alt="" decoding="async" loading="lazy" />
          </div>
        ))}
      </div>
      <div ref={copy} className="copy">
        {STORY.map((s, i) => (
          <div key={s.h} ref={(el) => { blocks.current[i] = el }} className="blk">
            <h2>{s.h}</h2>
            {s.p.map((t) => <p key={t}>{t}</p>)}
          </div>
        ))}
      </div>
    </section>
  )
}
