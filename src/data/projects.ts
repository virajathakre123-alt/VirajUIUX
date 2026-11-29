export type Project = { slug: string; title: string; category: string; year: string; role: string; tools: string; summary: string; image: string; placeholder?: boolean }
const img = (s: string) => `https://picsum.photos/seed/${s}/1400/875`
export const PROJECTS: Project[] = [
  { slug: 'trading-journal', title: 'Trading Journal', category: 'Full-Stack Product · Finance', year: '—', role: 'Full-Stack Developer & Product Designer', tools: 'React.js, Node.js, SQLite, Render', summary: 'A full-stack trading journal designed to help users record trades, review their decisions and understand their performance over time.', image: img('work1') },
  { slug: 'juhi-eye-care', title: 'Juhi Eye Care', category: 'Healthcare UX', year: '—', role: 'UI/UX Designer & UX Researcher', tools: 'Figma', summary: 'A patient-centred eye clinic platform designed to make treatment information easier to understand and appointment scheduling easier to navigate.', image: img('work2') },
  { slug: 'ginlo', title: 'GINLO', category: 'Fintech · Behaviour-Focused Design', year: '—', role: 'UI/UX Designer & UX Researcher', tools: 'Figma', summary: 'A mobile-first finance experience designed around better money-management habits, clearer financial information and more intuitive tracking.', image: img('work3') },
]
