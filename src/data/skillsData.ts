export type SkillCardData = {
  index: string
  title: string
  symbol: string
  angle: number
  speed: number
  trajectory: { x: number; y: number; z: number; scale: number }
  accent: string
  wash: string
  ink: string
  logo?: 'figma' | 'indesign' | 'illustrator' | 'photoshop' | 'ai' | 'html' | 'css' | 'javascript'
}

// Trajectories are normalized directions. The component scales them to the active viewport
// and clamps their range so cards remain inside the clipped fly-through stage on small screens.
export const ROLE_CARDS: SkillCardData[] = [
  { index: '1.1', title: 'UX Research', symbol: '⌕', angle: -142, speed: 0.92, trajectory: { x: -0.24, y: -0.27, z: 1450, scale: 2.5 }, accent: '#227864', wash: '#e9f5f1', ink: '#ffffff' },
  { index: '1.2', title: 'UI Designer', symbol: '◫', angle: -42, speed: 1.08, trajectory: { x: 0.24, y: -0.23, z: 1350, scale: 2.35 }, accent: '#3b67b2', wash: '#edf3fc', ink: '#ffffff' },
  { index: '1.3', title: 'Product Designer', symbol: '◇', angle: 28, speed: 1, trajectory: { x: 0.27, y: 0.2, z: 1500, scale: 2.55 }, accent: '#7251a2', wash: '#f4eefb', ink: '#ffffff' },
  { index: '1.4', title: 'Graphic Designer', symbol: '✳', angle: 142, speed: 0.96, trajectory: { x: -0.23, y: 0.22, z: 1400, scale: 2.4 }, accent: '#ad5538', wash: '#fbefeb', ink: '#ffffff' },
  { index: '1.5', title: 'Brand Guideline + Logo Design', symbol: '◉', angle: 88, speed: 1.12, trajectory: { x: 0.04, y: 0.29, z: 1550, scale: 2.6 }, accent: '#87651b', wash: '#f8f3e5', ink: '#ffffff' },
  { index: '1.6', title: 'Frontend Development', symbol: '</>', angle: -92, speed: 1.04, trajectory: { x: -0.29, y: -0.04, z: 1480, scale: 2.5 }, accent: '#176b87', wash: '#e8f5f8', ink: '#ffffff' },
]

export const TOOL_CARDS: SkillCardData[] = [
  { index: '2.1', title: 'Figma', symbol: 'F', logo: 'figma', angle: -150, speed: 1, trajectory: { x: -0.38, y: -0.32, z: 1450, scale: 2.5 }, accent: '#f24e1e', wash: '#f5f5f5', ink: '#20251f' },
  { index: '2.2', title: 'InDesign', symbol: 'Id', logo: 'indesign', angle: -54, speed: 0.94, trajectory: { x: 0.25, y: -0.18, z: 1400, scale: 2.4 }, accent: '#ff4b8b', wash: '#2e001d', ink: '#ffffff' },
  { index: '2.3', title: 'Illustrator', symbol: 'Ai', logo: 'illustrator', angle: 24, speed: 1.1, trajectory: { x: 0.38, y: -0.31, z: 1500, scale: 2.6 }, accent: '#ffb638', wash: '#302000', ink: '#ffffff' },
  { index: '2.4', title: 'Photoshop', symbol: 'Ps', logo: 'photoshop', angle: 140, speed: 1.02, trajectory: { x: -0.4, y: 0.03, z: 1425, scale: 2.45 }, accent: '#31a8ff', wash: '#001e36', ink: '#ffffff' },
  { index: '2.5', title: 'AI', symbol: 'AI', logo: 'ai', angle: 86, speed: 0.9, trajectory: { x: 0.4, y: 0.03, z: 1525, scale: 2.55 }, accent: '#8063d9', wash: '#e5dcff', ink: '#30205f' },
  { index: '2.6', title: 'HTML', symbol: '5', logo: 'html', angle: -110, speed: 0.96, trajectory: { x: -0.35, y: 0.36, z: 1470, scale: 2.5 }, accent: '#e34f26', wash: '#e34f26', ink: '#ffffff' },
  { index: '2.7', title: 'CSS', symbol: '3', logo: 'css', angle: -12, speed: 1.04, trajectory: { x: 0, y: 0.4, z: 1490, scale: 2.5 }, accent: '#1572b6', wash: '#1572b6', ink: '#ffffff' },
  { index: '2.8', title: 'JavaScript', symbol: 'JS', logo: 'javascript', angle: 58, speed: 0.98, trajectory: { x: 0.35, y: 0.35, z: 1540, scale: 2.6 }, accent: '#f0db4f', wash: '#f7df1e', ink: '#323330' },
]
