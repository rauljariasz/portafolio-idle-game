import type { Locale } from './locale'

/** Real CV data. The phone number is intentionally left out of the public portfolio. */
export interface CvSkillGroup {
  title: string
  skills: string[]
}

export interface CvExperience {
  company: string
  role: string
  period: string
  highlights: string[]
  stack?: string[]
}

export const PROFILE = {
  name: 'Raúl Arias',
  title: 'Software Engineer',
  location: 'Aragua, Venezuela',
  linkedin: 'https://linkedin.com/in/rauljariasz',
  summary:
    'Software Engineer with 4+ years of full stack experience. Specialized in optimizing software development with Artificial Intelligence, turning complex requirements into scalable, secure and high-performance solutions.',
} as const

export const BASE_SKILL_GROUPS: CvSkillGroup[] = [
  {
    title: 'Languages',
    skills: ['JavaScript', 'TypeScript', 'PHP', 'Go', 'Python', 'HTML', 'CSS'],
  },
  {
    title: 'AI & Automation',
    skills: ['Claude Code', 'MCP', 'RAG', 'Gemini CLI', 'Agents', 'LLMs', 'Codex', 'Prompt Engineering', 'AI-assisted development'],
  },
  {
    title: 'Web & Frameworks',
    skills: ['ReactJS', 'NextJS', 'Angular', 'Laravel', 'NodeJS', 'NestJS', 'ExpressJS', 'WordPress VIP', 'FastAPI', 'Gutenberg Blocks', 'Flutter', 'Strapi CMS', 'Prisma', 'ORMs'],
  },
  {
    title: 'Databases & Cloud',
    skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Firebase', 'Supabase', 'AWS'],
  },
  {
    title: 'Tools & Methodologies',
    skills: ['Git', 'GitHub', 'GitLab', 'Bitbucket', 'Jira', 'Trello', 'Scrum', 'Architecture & Integrations', 'UX/UI', 'Figma', 'NPM'],
  },
]

export const EXPERIENCE: CvExperience[] = [
  {
    company: 'Tribal Worldwide Guatemala',
    role: 'Software Engineer · Remote',
    period: 'Oct 2024 – Present',
    highlights: [
      'Designed and built a distributed microservices architecture for a high-concurrency banking platform conceived as an internal social network, decoupling legacy components.',
      'Restructured a sports pool platform (Angular, Flutter, Laravel) into a multitenant model with real-time data sync isolated per client.',
      'Designed the base architecture of an enterprise corporate portal under WordPress VIP standards, with custom Gutenberg blocks and strict security and performance controls.',
      'Boosted team delivery speed with AI tooling (Claude Code, prompt engineering, skills), speeding up refactors and complex bug fixing by 40%.',
      'Kept code stability above 94% since January 2025, completing 1,800+ engineering tasks with only 94 reported issues.',
    ],
  },
  {
    company: 'Tribal Worldwide Guatemala (Starbucks project)',
    role: 'Frontend Developer Mid · Freelance · Remote',
    period: 'Jul 2022 – Oct 2024',
    highlights: [
      'Led the structural and component design of the Starbucks e-commerce web app for El Salvador, Guatemala and Costa Rica.',
      'Integrated complex flows with the client core REST APIs and interactive Mapbox geolocation for delivery coverage and stores.',
      'Built the dynamic product catalog, category segmentation, a gamified loyalty levels system and advanced profile customization.',
      'Implemented analytics and conversion funnels with Google Tag Manager and Google Analytics.',
    ],
    stack: ['ReactJS', 'Vite', 'TailwindCSS', 'Mapbox', 'Google Tag Manager', 'Axios', 'REST APIs'],
  },
]

export interface Cv {
  profile: { name: string; title: string; location: string; linkedin: string; summary: string }
  skillGroups: CvSkillGroup[]
  experience: CvExperience[]
}

const CV_EN: Cv = { profile: PROFILE, skillGroups: BASE_SKILL_GROUPS, experience: EXPERIENCE }

/** Spanish translation of the CV. Skill and technology names stay as they are. */
const CV_ES: Cv = {
  profile: {
    ...PROFILE,
    title: 'Ingeniero de Software',
    summary:
      'Ingeniero de Software con más de 4 años de experiencia full stack. Especializado en optimizar el desarrollo de software con Inteligencia Artificial, transformando requerimientos complejos en soluciones escalables, seguras y de alto rendimiento.',
  },
  skillGroups: BASE_SKILL_GROUPS.map((group, i) => ({
    ...group,
    title: ['Lenguajes', 'IA y automatización', 'Web y frameworks', 'Bases de datos y nube', 'Herramientas y metodologías'][i] ?? group.title,
  })),
  experience: [
    {
      company: 'Tribal Worldwide Guatemala',
      role: 'Ingeniero de Software · Remoto',
      period: 'Oct 2024 – Actualidad',
      highlights: [
        'Diseñé y construí una arquitectura de microservicios distribuida para una plataforma bancaria de alta concurrencia concebida como red social interna, desacoplando componentes legacy.',
        'Reestructuré una plataforma de quinielas deportivas (Angular, Flutter, Laravel) a un modelo multitenant con sincronización de datos en tiempo real aislada por cliente.',
        'Diseñé la arquitectura base de un portal corporativo empresarial bajo los estándares de WordPress VIP, con bloques Gutenberg personalizados y controles estrictos de seguridad y rendimiento.',
        'Aceleré la entrega del equipo con herramientas de IA (Claude Code, prompt engineering, skills), agilizando refactors y la corrección de bugs complejos en un 40%.',
        'Mantengo la estabilidad del código por encima del 94% desde enero de 2025, con más de 1.800 tareas de ingeniería completadas y solo 94 incidencias reportadas.',
      ],
    },
    {
      company: 'Tribal Worldwide Guatemala (proyecto Starbucks)',
      role: 'Frontend Developer Mid · Freelance · Remoto',
      period: 'Jul 2022 – Oct 2024',
      highlights: [
        'Lideré el diseño estructural y de componentes de la web app de e-commerce de Starbucks para El Salvador, Guatemala y Costa Rica.',
        'Integré flujos complejos con las APIs REST del core del cliente y geolocalización interactiva con Mapbox para cobertura de delivery y tiendas.',
        'Construí el catálogo dinámico de productos, la segmentación por categorías, un sistema gamificado de niveles de lealtad y la personalización avanzada del perfil.',
        'Implementé analítica y embudos de conversión con Google Tag Manager y Google Analytics.',
      ],
      stack: EXPERIENCE[1]?.stack,
    },
  ],
}

/** The CV in the requested language. */
export function cvFor(locale: Locale): Cv {
  return locale === 'es' ? CV_ES : CV_EN
}
