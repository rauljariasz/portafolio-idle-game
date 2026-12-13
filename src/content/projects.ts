import type { Unlockable } from '../domain/projects'
import type { Locale } from './locale'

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

type ProjectText = Pick<Project, 'title' | 'context' | 'period' | 'summary' | 'highlights'>

/** Spanish text for each project; ids, unlock rules and stacks come from PROJECTS. */
const PROJECTS_ES: Record<string, ProjectText> = {
  'idle-portfolio': {
    title: 'Este portafolio idle',
    context: 'Proyecto personal',
    period: '2026',
    summary: 'El juego que estás jugando: un portafolio donde el progreso revela el CV y los proyectos reales.',
    highlights: [
      'Mundo 3D low-poly construido por código y renderizado con estética pixelada.',
      'Arquitectura hexagonal: reglas del juego puras, capa de aplicación y guardado versionado en localStorage con migraciones.',
      'Hecho con desarrollo asistido por IA: Claude Code con planificación, tareas test-first y verificación independiente.',
    ],
  },
  'starbucks-ecommerce': {
    title: 'E-commerce de Starbucks',
    context: 'Tribal Worldwide Guatemala · El Salvador, Guatemala y Costa Rica',
    period: 'Jul 2022 – Oct 2024',
    summary: 'Diseño estructural y de componentes de la web app de e-commerce de Starbucks para tres países.',
    highlights: [
      'Integré flujos complejos con las APIs REST del core del cliente y geolocalización interactiva con Mapbox para cobertura de delivery y tiendas.',
      'Construí el catálogo dinámico de productos, la segmentación por categorías, un sistema gamificado de niveles de lealtad y la personalización avanzada del perfil.',
      'Implementé analítica y embudos de conversión con Google Tag Manager y Google Analytics.',
    ],
  },
  'ai-tooling': {
    title: 'Herramientas de ingeniería asistida por IA',
    context: 'Tribal Worldwide Guatemala',
    period: 'Oct 2024 – Actualidad',
    summary: 'Aceleré la entrega del equipo con herramientas de IA: Claude Code, prompt engineering y skills.',
    highlights: [
      'Refactors y corrección de bugs complejos un 40% más rápidos.',
      'Estabilidad del código por encima del 94% desde enero de 2025, con más de 1.800 tareas de ingeniería completadas y solo 94 incidencias reportadas.',
    ],
  },
  'sports-pool': {
    title: 'Plataforma multitenant de quinielas deportivas',
    context: 'Tribal Worldwide Guatemala',
    period: 'Oct 2024 – Actualidad',
    summary: 'Reestructuré una plataforma de quinielas deportivas a un modelo multitenant.',
    highlights: ['Sincronización de datos en tiempo real aislada por cliente.'],
  },
  'corporate-portal': {
    title: 'Portal corporativo empresarial',
    context: 'Tribal Worldwide Guatemala',
    period: 'Oct 2024 – Actualidad',
    summary: 'Arquitectura base de un portal corporativo empresarial bajo los estándares de WordPress VIP.',
    highlights: ['Bloques Gutenberg personalizados.', 'Controles estrictos de seguridad y rendimiento.'],
  },
  'banking-platform': {
    title: 'Plataforma social bancaria',
    context: 'Tribal Worldwide Guatemala',
    period: 'Oct 2024 – Actualidad',
    summary:
      'Arquitectura de microservicios distribuida para una plataforma bancaria de alta concurrencia concebida como red social interna.',
    highlights: ['Componentes legacy desacoplados.', 'Diseñada para alta concurrencia.'],
  },
}

/** Projects with their text in the requested language. */
export function projectsFor(locale: Locale): Project[] {
  if (locale === 'en') return PROJECTS
  return PROJECTS.map((project) => ({ ...project, ...PROJECTS_ES[project.id] }))
}
