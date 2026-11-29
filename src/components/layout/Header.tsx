'use client'
import { useEffect, useState } from 'react'
import { NAV, SITE } from '@/data/site'

export default function Header() {
  const [brand, setBrand] = useState(false) // the name docks at the top once the hero's large name has left
  useEffect(() => {
    const on = () => setBrand(window.scrollY > window.innerHeight * 1.6)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <>
      <nav className="bar" aria-label="Primary">
        {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
      </nav>
      <a className={brand ? 'brand on' : 'brand'} href="#top" aria-label={`${SITE.name}, back to top`}>{SITE.name}</a>
    </>
  )
}
