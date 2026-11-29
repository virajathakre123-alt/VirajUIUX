import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PROJECTS } from '@/data/projects'

export function generateStaticParams() { return PROJECTS.map((p) => ({ slug: p.slug })) }

export default function CaseStudy({ params }: { params: { slug: string } }) {
  const p = PROJECTS.find((x) => x.slug === params.slug)
  if (!p) notFound()
  return (
    <main className="cp">
      <Link href="/#work" className="meta">← All work</Link>
      <h1>{p.title}</h1>
      <p className="meta">{[p.category, p.role, p.tools].filter(Boolean).join(' · ')}</p>
      <p>{p.summary}</p>
      <p className="meta">The full case study is still to be written. Only verified details are shown here.</p>
    </main>
  )
}
