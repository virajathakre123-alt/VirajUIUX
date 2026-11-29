// Verified details only. Empty values are hidden / shown as "to add" in the UI.
export const SITE = {
  name: 'Viraj Thakre',
  role: 'UI/UX Designer, Product Designer, Front-End Developer',
  email: 'virajathakre123@gmail.com',
  location: ['Pune', 'Maharashtra', 'India'],
  portfolio: 'https://viraj-uiux.vercel.app/',
  phone: '',
  linkedin: 'https://www.linkedin.com/in/virajthakre/',
  behance: 'https://www.behance.net/virajthakre',
  available: true,
}
export const NAV = [{ href: '#work', label: 'Work' }, { href: '#contact', label: 'Contact' }]

export type Img = { src: string; ratio: string }
const p = (seed: string, w: number, h: number) => `https://picsum.photos/seed/${seed}/${w}/${h}`
export type HeroItem = Img & { w: number; tx: number; ty: number; k: number }
// w: width in vw · tx/ty: scatter target (% of viewport) · k: exit distance multiplier (parallax depth)
export const HERO: HeroItem[] = [
  { src: '/images/opening/P_1.png', ratio: '3/4', w: 13, tx: -40, ty: -30, k: 2.6 }, { src: '/images/opening/P_2.png', ratio: '4/5', w: 11, tx: 38, ty: -34, k: 2.2 },
  { src: '/images/opening/P_3.png', ratio: '4/3', w: 16, tx: -64, ty: 8, k: 1.6 }, { src: '/images/opening/P_4.png', ratio: '3/4', w: 12, tx: 64, ty: 12, k: 1.7 },
  { src: '/images/opening/P_5.png', ratio: '3/2', w: 15, tx: -28, ty: 40, k: 2.4 }, { src: '/images/opening/P_6.png', ratio: '3/4', w: 11, tx: 30, ty: 38, k: 2 },
  { src: '/images/opening/P_7.png', ratio: '1/1', w: 10, tx: -6, ty: -44, k: 3 }, { src: '/images/opening/P_8.png', ratio: '3/4', w: 12, tx: 8, ty: 44, k: 2.8 },
  { src: '/images/opening/P_9.png', ratio: '4/5', w: 10, tx: -18, ty: -8, k: 2.3 }, { src: '/images/opening/P_10.png', ratio: '3/4', w: 11, tx: 20, ty: 6, k: 2.5 },
  { src: '/images/opening/P_11.png', ratio: '3/4', w: 10, tx: -52, ty: -14, k: 2 }, { src: '/images/opening/P_12.png', ratio: '4/5', w: 11, tx: 52, ty: -10, k: 2.1 },
]
export const PORTRAIT = '/images/viraj-profile.png'
export const ORBIT: Img[] = [
  { src: '/images/process/Cosrent.png', ratio: '3/4' },
  { src: '/images/process/Designhub.png', ratio: '1/1' },
  { src: '/images/process/Ginlo.png', ratio: '4/5' },
  { src: '/images/process/Skinora.png', ratio: '4/3' },
  { src: '/images/process/bss.jpg', ratio: '3/4' },
  { src: '/images/process/ecoplaydaily.png', ratio: '1/1' },
  { src: '/images/process/parallel.png', ratio: '4/5' },
  { src: '/images/process/relief.png', ratio: '3/4' },
]
export const STORY = [
  { h: 'What I do', p: ['I work across the parts of product design that turn an idea into a usable experience — understanding the problem, organising information, shaping interactions and refining the interface.', 'My focus is on making digital products easier to navigate, easier to understand and more coherent across devices.'] },
  { h: 'My studies', p: ["I'm pursuing a Bachelor of Design in UI/UX Design at D Y Patil International University, Pune.", 'My design education complements hands-on work in research, interface design, prototyping, branding and frontend development.'] },
  { h: 'My process', p: ['I prefer to understand the problem before committing to a solution.', "I organise what I've learned, map the journey, explore possible directions, build prototypes and refine the experience around its purpose. My frontend background helps me think about feasibility while designing."] },
]
