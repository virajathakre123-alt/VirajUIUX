'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import styles from './SkillsFlyThroughSection.module.css'

const capabilities = [
  { name: 'UI/UX Design', color: '#f3c642', rotate: -5, enterRotate: -12 },
  { name: 'Product Design', color: '#f1844d', rotate: 3.5, enterRotate: 11 },
  { name: 'UX Research', color: '#ed6650', rotate: -2.5, enterRotate: -9 },
  { name: 'Interaction Design', color: '#f3a1ad', rotate: 4, enterRotate: 12 },
  { name: 'Creative Development', color: '#438fe8', rotate: -3, enterRotate: -10 },
]

const wordTiles = [
  { word: 'THE', name: 'Figma', kind: 'figma' },
  { word: 'TOOLS', name: 'Adobe Photoshop', kind: 'photoshop' },
  { word: 'I', name: 'Adobe Illustrator', kind: 'illustrator' },
  { word: 'USE', name: 'Adobe InDesign', kind: 'indesign' },
  { word: 'TO', name: 'HTML5', kind: 'html' },
  { word: 'MAKE', name: 'CSS3', kind: 'css' },
  { word: 'THINGS', name: 'JavaScript', kind: 'javascript' },
]

function SoftwareMark({ kind }: { kind: string }) {
  if (kind === 'figma') return (
    <svg viewBox="0 0 36 54" className={styles.figmaMark} aria-hidden="true">
      <path fill="#f24e1e" d="M9 0h9v18H9A9 9 0 0 1 9 0Z" />
      <path fill="#ff7262" d="M18 0h9a9 9 0 0 1 0 18h-9V0Z" />
      <path fill="#a259ff" d="M9 18h9v18H9a9 9 0 0 1 0-18Z" />
      <circle cx="27" cy="27" r="9" fill="#1abcfe" />
      <path fill="#0acf83" d="M9 36h9v9a9 9 0 1 1-9-9Z" />
    </svg>
  )

  if (kind === 'photoshop' || kind === 'illustrator' || kind === 'indesign') {
    const colors = kind === 'photoshop'
      ? { fill: '#001e36', stroke: '#31a8ff', text: '#31a8ff', letters: 'Ps' }
      : kind === 'illustrator'
        ? { fill: '#330e00', stroke: '#ff9a00', text: '#ff9a00', letters: 'Ai' }
        : { fill: '#2e001d', stroke: '#ff4b8b', text: '#ff4b8b', letters: 'Id' }
    return (
      <svg viewBox="0 0 64 64" className={styles.adobeMark} aria-hidden="true">
        <rect x="1" y="1" width="62" height="62" rx="8" fill={colors.fill} stroke={colors.stroke} strokeWidth="2" />
        <text x="32" y="43" fill={colors.text} fontFamily="Arial, Helvetica, sans-serif" fontSize="31" fontWeight="600" letterSpacing="-2" textAnchor="middle">{colors.letters}</text>
      </svg>
    )
  }

  if (kind === 'html' || kind === 'css') {
    const isHtml = kind === 'html'
    return (
      <svg viewBox="0 0 100 100" className={styles.webMark} aria-hidden="true">
        <path fill={isHtml ? '#e34f26' : '#1572b6'} d="M10 5h80l-7.2 76L50 95 17.2 81z" />
        <text x="50" y="72" fill="#fff" fontFamily="Arial, Helvetica, sans-serif" fontSize="64" fontWeight="700" textAnchor="middle">{isHtml ? '5' : '3'}</text>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 64 64" className={styles.javascriptMark} aria-hidden="true">
      <rect width="64" height="64" rx="4" fill="#f7df1e" />
      <text x="53" y="53" fill="#20251f" fontFamily="Arial, Helvetica, sans-serif" fontSize="23" fontWeight="700" letterSpacing="-1" textAnchor="end">JS</text>
    </svg>
  )
}

export default function SkillsFlyThroughSection() {
  const root = useRef<HTMLElement>(null)
  const capabilityScene = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const softwareScene = useRef<HTMLDivElement>(null)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const tileFlips = useRef<(HTMLSpanElement | null)[]>([])
  const [softwareRevealed, setSoftwareRevealed] = useState(false)

  useEffect(() => {
    if (!root.current || !capabilityScene.current || !softwareScene.current) return

    const cardNodes = cards.current.filter((node): node is HTMLDivElement => node !== null)
    const tileNodes = tiles.current.filter((node): node is HTMLButtonElement => node !== null)
    const flipNodes = tileFlips.current.filter((node): node is HTMLSpanElement => node !== null)
    let locked = false
    let lockY = 0
    let touchY = 0
    let holdTimer: number | undefined
    let pinTrigger: ScrollTrigger | undefined
    let entrance: gsap.core.Timeline | undefined
    let fade: gsap.core.Timeline | undefined
    let tileEntrance: gsap.core.Timeline | undefined
    let flip: gsap.core.Timeline | undefined

    const context = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (reducedMotion) {
        setSoftwareRevealed(true)
        return
      }

      gsap.set(tileNodes, { opacity: 0, y: 26, scale: 0.92 })

      const beginTileReveal = () => {
        if (tileEntrance) return
        lockSceneAt(softwareScene.current!)
        tileEntrance = gsap.timeline()
        tileEntrance.to(tileNodes, { opacity: 1, y: 0, scale: 1, duration: 0.48, stagger: 0.06, ease: 'back.out(1.25)' })
          .add(() => {
            flip = gsap.timeline({ onComplete: () => { setSoftwareRevealed(true); clearLock() } })
            flip.to(flipNodes, { rotationX: -180, duration: 0.56, stagger: 0.105, ease: 'power3.inOut' })
          })
      }

      const removePin = () => {
        pinTrigger?.kill()
        pinTrigger = undefined
      }

      const clearLock = () => {
        locked = false
        if (holdTimer !== undefined) window.clearTimeout(holdTimer)
        holdTimer = undefined
        removePin()
      }

      const lockSceneAt = (scene: HTMLElement) => {
        locked = true
        lockY = scene.getBoundingClientRect().top + window.scrollY
        window.scrollTo(0, lockY)
        pinTrigger = ScrollTrigger.create({
          trigger: scene,
          start: 'top top',
          end: '+=10000',
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
        })
      }

      const unlockAfterHold = () => {
        if (!locked) return
        clearLock()
        fade = gsap.timeline({
          scrollTrigger: {
            trigger: capabilityScene.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        fade.to(cardNodes, {
          opacity: 0,
          x: (index) => index % 2 ? 50 : -42,
          y: -44,
          rotate: (index) => capabilities[index].rotate + (index % 2 ? 7 : -7),
          scale: 0.96,
          ease: 'none',
        })
        ScrollTrigger.refresh()
      }

      const escapeUpward = () => {
        if (!locked) return
        clearLock()
        entrance?.kill()
        entrance = undefined
        gsap.set(cardNodes, { clearProps: 'transform,opacity' })
      }

      const onScroll = () => {
        if (!locked) return
        if (window.scrollY < lockY - 2) {
          escapeUpward()
          return
        }
        if (window.scrollY > lockY + 2) window.scrollTo(0, lockY)
      }

      const onWheel = (event: WheelEvent) => {
        if (locked && event.deltaY > 0) event.preventDefault()
      }
      const onKeyDown = (event: KeyboardEvent) => {
        if (locked && ['ArrowDown', 'PageDown', ' ', 'End'].includes(event.key)) event.preventDefault()
      }
      const onTouchStart = (event: TouchEvent) => { touchY = event.touches[0]?.clientY ?? 0 }
      const onTouchMove = (event: TouchEvent) => {
        const nextY = event.touches[0]?.clientY ?? touchY
        if (locked && nextY < touchY) event.preventDefault()
        touchY = nextY
      }

      window.addEventListener('wheel', onWheel, { passive: false })
      window.addEventListener('keydown', onKeyDown)
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('touchstart', onTouchStart, { passive: true })
      window.addEventListener('touchmove', onTouchMove, { passive: false })

      const startSequence = () => {
        if (locked) return
        lockSceneAt(capabilityScene.current!)

        entrance?.kill()
        entrance = undefined
        fade?.scrollTrigger?.kill()
        fade?.kill()
        fade = undefined
        gsap.set(cardNodes, { clearProps: 'transform,opacity' })
        cardNodes.forEach((card, index) => {
          const capability = capabilities[index]
          const delay = index * 0.13
          const cardFall = gsap.timeline()
          cardFall.fromTo(card, {
            opacity: 0,
            x: index % 2 ? 46 : -38,
            y: -window.innerHeight * (0.7 + index * 0.035),
            rotate: capability.enterRotate,
            scale: 0.94,
          }, {
            opacity: 1,
            x: 0,
            y: 0,
            rotate: capability.rotate,
            scale: 1,
            duration: 0.72 + index * 0.025,
            ease: 'power3.in',
          })
          cardFall.to(card, { y: -5, rotate: capability.rotate + (index % 2 ? -0.8 : 0.8), duration: 0.11, ease: 'power1.out' })
          cardFall.to(card, { y: 0, rotate: capability.rotate, duration: 0.24, ease: 'elastic.out(1, 0.55)' })
          entrance ??= gsap.timeline({ onComplete: () => { holdTimer = window.setTimeout(unlockAfterHold, 1200) } })
          entrance.add(cardFall, delay)
        })
      }

      ScrollTrigger.create({
        trigger: capabilityScene.current,
        start: 'top top',
        end: 'bottom top',
        onEnter: startSequence,
        onEnterBack: startSequence,
      })
      ScrollTrigger.create({
        trigger: softwareScene.current,
        start: 'top top',
        once: true,
        onEnter: beginTileReveal,
      })

      return () => {
        window.removeEventListener('wheel', onWheel)
        window.removeEventListener('keydown', onKeyDown)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('touchstart', onTouchStart)
        window.removeEventListener('touchmove', onTouchMove)
        if (holdTimer !== undefined) window.clearTimeout(holdTimer)
        entrance?.kill()
        fade?.scrollTrigger?.kill()
        fade?.kill()
        tileEntrance?.kill()
        flip?.kill()
        removePin()
      }
    }, root)

    return () => context.revert()
  }, [])

  return (
    <section ref={root} className={styles.section} aria-label="Capabilities and software">
      <div ref={capabilityScene} className={styles.capabilitiesScene} aria-labelledby="capabilities-title">
        <div className={styles.sceneInner}>
          <p id="capabilities-title" className={styles.sectionLabel}>01 / CAPABILITIES</p>
          <div className={styles.cardStack}>
            {capabilities.map((capability, index) => (
              <div
                className={`${styles.capability} ${styles[`capability${index + 1}`]}`}
                key={capability.name}
                ref={(element) => { cards.current[index] = element }}
                style={{ '--card-color': capability.color, '--card-rotation': `${capability.rotate}deg` } as CSSProperties}
                aria-label={capability.name}
                role="img"
              >
                <span>{capability.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div ref={softwareScene} className={styles.softwareScene} aria-labelledby="software-title">
        <div className={styles.sceneInner}>
          <p id="software-title" className={styles.sectionLabel}>02 / SOFTWARE</p>
          <div className={`${styles.softwareRow} ${softwareRevealed ? styles.softwareRevealed : ''}`}>
            {wordTiles.map((tile, index) => (
              <button
                className={styles.tile}
                type="button"
                key={tile.word}
                data-label={tile.name}
                aria-label={`${tile.word}; reveals ${tile.name}`}
                ref={(element) => { tiles.current[index] = element }}
              >
                <span className={styles.flipFrame} ref={(element) => { tileFlips.current[index] = element }}>
                  <span className={styles.tileFace} aria-hidden="true">{tile.word}</span>
                  <span className={`${styles.tileFace} ${styles.tileBack}`} aria-hidden="true"><SoftwareMark kind={tile.kind} /></span>
                </span>
              </button>
            ))}
          </div>
          <p className={styles.softwareSentence} aria-hidden="true">THE TOOLS I USE TO MAKE THINGS</p>
          <ul className={styles.accessibleTools} aria-label="Software shown">
            {wordTiles.map((tile) => <li key={tile.name}>{tile.name}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}
