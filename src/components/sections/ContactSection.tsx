'use client'
import { FormEvent, useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { SITE } from '@/data/site'

type Errs = { name?: string; email?: string; msg?: string }

export default function ContactSection() {
  const root = useRef<HTMLElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [errs, setErrs] = useState<Errs>({})
  const [status, setStatus] = useState('')
  const [hint, setHint] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const r = root.current!
      gsap.fromTo(r, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power2.out', scrollTrigger: { trigger: r, start: 'top 85%', once: true } })
      // Curtain: the Work section stays on top while this content rises from beneath it
      gsap.fromTo(content.current, { yPercent: -18 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'top 20%', scrub: true } })
      const items = r.querySelectorAll('[data-rv]')
      gsap.set(items, { opacity: 0, y: 20 })
      gsap.to(items, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 55%', once: true } })
    })
    return () => mm.revert()
  }, [])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const name = String(f.get('name')).trim(), email = String(f.get('email')).trim(), msg = String(f.get('message')).trim()
    const next: Errs = { name: name ? undefined : 'Enter your name.', email: /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter a valid email address.', msg: msg ? undefined : 'Enter a message.' }
    setErrs(next)
    if (next.name || next.email || next.msg) return
    setIsSubmitting(true)
    setStatus('Sending your message…')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message: msg, website: String(f.get('website') ?? '') }),
      })
      if (!response.ok) throw new Error('Message delivery failed')
      setStatus('Thanks — your message has been sent.')
      form.reset()
    } catch {
      setStatus('Sorry, your message could not be sent right now. Please email me directly at ' + SITE.email + '.')
    } finally {
      setIsSubmitting(false)
    }
  }
  const social = (label: string, url: string) => url
    ? <a key={label} data-rv className="pillbtn" href={url} target="_blank" rel="noopener noreferrer">{label}</a>
    : <button key={label} data-rv className="pillbtn" onClick={() => { setHint(`Add the ${label} URL in src/data/site.ts`); setTimeout(() => setHint(''), 2500) }}>{label}</button>

  return (
    <footer id="contact" ref={root} className="contact" aria-label="Contact">
      <div className="inner" ref={content}>
        <div className="matrix">
          <div data-rv><h3>Location</h3>{SITE.location.map((l) => <p key={l}>{l}</p>)}</div>
          <div data-rv><h3>Direct</h3><a href={`mailto:${SITE.email}`}>{SITE.email}</a>{SITE.phone && <a href={`tel:${SITE.phone.replace(/\s/g, '')}`}>{SITE.phone}</a>}</div>
          <div data-rv><h3>Portfolio</h3><a href={SITE.portfolio} target="_blank" rel="noopener noreferrer">{SITE.portfolio.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a></div>
          <div className="elsewhere" data-rv>
            <h3>Elsewhere</h3>
            <p>Behance: <a href={SITE.behance} target="_blank" rel="noopener noreferrer">{SITE.name}</a></p>
            <p>LinkedIn: <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">{SITE.name}</a></p>
          </div>
        </div>
        <div className="pills">
          {social('LinkedIn', SITE.linkedin)}
          {social('Behance', SITE.behance)}
          <a data-rv className="pillbtn" href="https://drive.google.com/file/d/1Ey8vdpR1bHciTnDyP6NLmd6CWI-jrZgR/view?usp=sharing" target="_blank" rel="noopener noreferrer">Resume</a>
        </div>
        {hint && <p className="status" role="status" style={{ textAlign: 'center', margin: '-48px auto 40px' }}>{hint}</p>}
        <form className="form" data-rv noValidate onSubmit={submit}>
          <h2>Have a project in mind?</h2>
          <p className="formIntro">Tell me a little about it. I’ll be glad to hear from you.</p>
          <div className="row">
            <div className="f"><input name="name" placeholder=" " autoComplete="name" required aria-describedby="e-name" /><span>Name</span><small className="err" id="e-name">{errs.name}</small></div>
            <div className="f"><input name="email" type="email" placeholder=" " autoComplete="email" required aria-describedby="e-email" /><span>Email</span><small className="err" id="e-email">{errs.email}</small></div>
          </div>
          <div className="f"><textarea name="message" rows={3} placeholder=" " required aria-describedby="e-msg" /><span>Message</span><small className="err" id="e-msg">{errs.msg}</small></div>
          <div className="honeypot" aria-hidden="true"><label htmlFor="website">Leave this field empty</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
          <div className="send"><p className="status" role="status">{status}</p><button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send message'} <span className="arr" aria-hidden="true">↗</span></button></div>
        </form>
      </div>
      <div className="legal" data-rv>
        <span>Copyright © {new Date().getFullYear()} {SITE.name}</span><span>Pune, India</span><span>Design &amp; development by {SITE.name}</span>
      </div>
    </footer>
  )
}
