import type { Unlockable } from '../domain/projects'

/** Real projects from the CV. Clients under confidentiality stay unnamed; nothing here is invented. */
export interface Project extends Unlockable {
  title: string
  context: string
  period: string
  summary: string
  highlights: string[]
  stack: string[]
}

export const PROJECTS: Project[] = [
  {
    id: 'idle-portfolio',
    requirement: { kind: 'start' },
    title: 'This idle-game portfolio',
    context: 'Personal project',
    period: '2026',
    summary: 'The game you are playing: a portfolio where progress reveals the real CV and projects.',
    highlights: [
      'Low-poly 3D world built in code and rendered with a pixelated look.',
      'Hexagonal architecture: pure game rules, application layer, versioned localStorage saves with migrations.',
      'Built with AI-assisted development: Claude Code with planning, test-first tasks and independent verification.',
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'Vite', 'Vitest'],
  },
  {
    id: 'starbucks-ecommerce',
    requirement: { kind: 'career', level: 1 },
    title: 'Starbucks e-commerce',
    context: 'Tribal Worldwide Guatemala · El Salvador, Guatemala and Costa Rica',
    period: 'Jul 2022 – Oct 2024',
    summary: 'Structural and component design of the Starbucks e-commerce web app for three countries.',
    highlights: [
      'Integrated complex flows with the client core REST APIs and interactive Mapbox geolocation for delivery coverage and stores.',
      'Built the dynamic product catalog, category segmentation, a gamified loyalty levels system and advanced profile customization.',
      'Implemented analytics and conversion funnels with Google Tag Manager and Google Analytics.',
    ],
    stack: ['ReactJS', 'Vite', 'TailwindCSS', 'Mapbox', 'Google Tag Manager', 'Axios', 'REST APIs'],
  },
  {
    id: 'ai-tooling',
    requirement: { kind: 'skills', count: 3 },
    title: 'AI-assisted engineering tooling',
    context: 'Tribal Worldwide Guatemala',
    period: 'Oct 2024 – Present',
    summary: 'Boosted team delivery speed with AI tooling: Claude Code, prompt engineering and skills.',
    highlights: [
      'Sped up refactors and complex bug fixing by 40%.',
      'Kept code stability above 94% since January 2025, completing 1,800+ engineering tasks with only 94 reported issues.',
    ],
    stack: ['Claude Code', 'MCP', 'Agents', 'Skills', 'Prompt Engineering'],
  },
  {
    id: 'sports-pool',
    requirement: { kind: 'career', level: 2 },
    title: 'Multitenant sports pool platform',
    context: 'Tribal Worldwide Guatemala',
    period: 'Oct 2024 – Present',
    summary: 'Restructured a sports pool platform into a multitenant model.',
    highlights: ['Real-time data sync isolated per client.'],
    stack: ['Angular', 'Flutter', 'Laravel'],
  },
  {
    id: 'corporate-portal',
    requirement: { kind: 'skills', count: 8 },
    title: 'Enterprise corporate portal',
    context: 'Tribal Worldwide Guatemala',
    period: 'Oct 2024 – Present',
    summary: 'Base architecture of an enterprise corporate portal under WordPress VIP standards.',
    highlights: ['Custom Gutenberg blocks.', 'Strict security and performance controls.'],
    stack: ['WordPress VIP', 'Gutenberg Blocks', 'PHP'],
  },
  {
    id: 'banking-platform',
    requirement: { kind: 'career', level: 3 },
    title: 'Banking social platform',
    context: 'Tribal Worldwide Guatemala',
    period: 'Oct 2024 – Present',
    summary:
      'Distributed microservices architecture for a high-concurrency banking platform conceived as an internal social network.',
    highlights: ['Decoupled legacy components.', 'Designed for high concurrency.'],
    stack: ['Microservices', 'Architecture & Integrations'],
  },
]
