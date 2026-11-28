// Single source of truth for profile content. Keep in sync with the CV and LinkedIn.
export type Lang = 'en' | 'es';
type L = Record<Lang, string>;

export const profile = {
  name: 'Julian Betancourt Cuervo',
  initials: 'JB',
  headline: {
    en: 'Senior QA Automation Engineer · Playwright SME · AI-Assisted Testing',
    es: 'Senior QA Automation Engineer · Playwright SME · Testing asistido por IA',
  } as L,
  location: { en: 'Bogotá, Colombia · Remote', es: 'Bogotá, Colombia · Remoto' } as L,
  email: 'carramplancha@gmail.com',
  phone: '+57 300 682 2639', // CV only
  website: 'https://julianbeta.github.io',
  linkedin: 'https://www.linkedin.com/in/julian-betancourt-cuervo-a05820ab/',
  github: 'https://github.com/JulianBeta',
  cv: { en: '/cv/Julian-Betancourt-CV.pdf', es: '/cv/Julian-Betancourt-CV-ES.pdf' } as L,
  summary: {
    en: 'I design, build and scale test automation that teams actually trust. Over 11 years I have gone from manual and Selenium suites to leading a QA Center of Excellence that standardized Playwright for E2E and API testing across client teams — and today I focus on bringing AI into testing responsibly: MCP-driven test generation, self-healing, and evaluating LLM-powered products.',
    es: 'Diseño, construyo y escalo automatización de pruebas en la que los equipos realmente confían. En 11 años pasé de suites manuales y Selenium a liderar un Centro de Excelencia de QA que estandarizó Playwright para pruebas E2E y de API en múltiples equipos — y hoy me enfoco en llevar la IA al testing de forma responsable: generación de pruebas con MCP, self-healing y evaluación de productos basados en LLMs.',
  } as L,
  stats: [
    { value: '11+', label: { en: 'years in QA', es: 'años en QA' } as L },
    { value: '4+', label: { en: 'years leading', es: 'años liderando' } as L },
    { value: '40%', label: { en: 'faster, more reliable runs', es: 'ejecuciones más rápidas y estables' } as L },
    { value: '30%', label: { en: 'less maintenance with AI', es: 'menos mantenimiento con IA' } as L },
  ],
};

/** Home hero. `locatorText` is the excerpt of `description` the Inspect mode's locator matches on. */
export const hero = {
  name: 'Julian Betancourt',
  roles: [
    {
      id: 'engineer',
      label: 'Senior QA Automation Engineer',
      description: {
        en: 'I design, build and scale test automation that teams actually trust — UI, API and AI-assisted.',
        es: 'Diseño, construyo y escalo automatización de pruebas en la que los equipos realmente confían: UI, API y asistida por IA.',
      } as L,
      locatorText: { en: 'teams actually trust', es: 'realmente confían' } as L,
      skills: ['Playwright', 'TypeScript', 'API testing', 'GitHub Actions', 'AI / MCP'],
    },
    {
      id: 'lead',
      label: 'QA Lead',
      description: {
        en: 'I led a QA Center of Excellence that standardized Playwright for E2E and API testing across client teams.',
        es: 'Lideré un Centro de Excelencia de QA que estandarizó Playwright para pruebas E2E y de API en múltiples equipos.',
      } as L,
      locatorText: { en: 'QA Center of Excellence', es: 'Centro de Excelencia de QA' } as L,
      skills: ['QA strategy', 'Quality roadmap', 'Mentorship', 'Playwright standard'],
    },
  ],
};

export interface Job {
  role: L;
  company: string;
  place: L;
  start: string;
  end: string | null;
  highlights: Record<Lang, string[]>;
  stack: string[];
}

export const experience: Job[] = [
  {
    role: { en: 'Senior QA Automation Engineer', es: 'Senior QA Automation Engineer' },
    company: 'Perficient Latin America',
    place: { en: 'Bogotá, Colombia', es: 'Bogotá, Colombia' },
    start: '2026-09',
    end: null,
    highlights: {
      en: [
        'UI test automation with Playwright.',
        'Data validation and backend checks with SQL.',
        'Working in a Microsoft Azure environment with Copilot for AI-assisted test development.',
      ],
      es: [
        'Automatización de pruebas de UI con Playwright.',
        'Validación de datos y verificaciones de backend con SQL.',
        'Trabajo en un entorno Microsoft Azure con Copilot para desarrollo de pruebas asistido por IA.',
      ],
    },
    stack: ['Playwright', 'SQL', 'Microsoft Azure', 'Copilot'],
  },
  {
    role: { en: 'QA TechLab CoE Lead · QA Subject Matter Expert', es: 'Líder CoE QA TechLab · QA Subject Matter Expert' },
    company: 'LeanTech',
    place: { en: 'Remote', es: 'Remoto' },
    start: '2024-03',
    end: '2026-02',
    highlights: {
      en: [
        'Established Playwright as the enterprise-wide standard for E2E and API automation, improving execution speed and reliability by 40%.',
        'Led the QA Center of Excellence, defining the quality roadmap across multiple client-facing product teams.',
        'Pioneered Playwright MCP for AI-assisted test generation and self-healing scripts, cutting maintenance by 30%.',
        'Architected a Playwright API layer validating Auth0 OAuth 2.0/OIDC token exchanges and RBAC across microservices.',
        'Integrated API security checks into CI/CD: token expiry, signature validation and unauthorized redirect-URI prevention.',
        'Implemented Page Object Model and Screenplay patterns in TypeScript for large, maintainable enterprise suites.',
        'Founded "QA Forums" to mentor junior and mid-level engineers and raise technical maturity.',
      ],
      es: [
        'Establecí Playwright como estándar empresarial para automatización E2E y de API, mejorando velocidad y confiabilidad en un 40%.',
        'Lideré el Centro de Excelencia de QA, definiendo la hoja de ruta de calidad para múltiples equipos de producto.',
        'Impulsé Playwright MCP para generación de pruebas asistida por IA y scripts self-healing, reduciendo el mantenimiento un 30%.',
        'Diseñé una capa de pruebas de API en Playwright para validar intercambios de tokens OAuth 2.0/OIDC de Auth0 y RBAC en microservicios.',
        'Integré pruebas de seguridad de API en CI/CD: expiración de tokens, validación de firmas y prevención de redirect URI no autorizados.',
        'Implementé los patrones Page Object Model y Screenplay en TypeScript para suites empresariales grandes y mantenibles.',
        'Fundé "QA Forums" para mentorear ingenieros junior y semi-senior y elevar la madurez técnica.',
      ],
    },
    stack: ['Playwright', 'TypeScript', 'Node.js', 'AI/LLM', 'Jenkins', 'AWS', 'GitHub Actions'],
  },
  {
    role: { en: 'Test System Specialist', es: 'Test System Specialist' },
    company: 'Amadeus',
    place: { en: 'Bogotá, Colombia', es: 'Bogotá, Colombia' },
    start: '2023-08',
    end: '2024-03',
    highlights: {
      en: [
        'SME for the core Inventory and Flight Systems (UCS) serving global airline clients.',
        'Developed and debugged backend test scripts; deep log investigations for root-cause analysis.',
        'Primary technical contact for airline clients on testability and escalated issues.',
      ],
      es: [
        'SME de los sistemas centrales de Inventario y Vuelos (UCS) para aerolíneas globales.',
        'Desarrollé y depuré scripts de prueba backend; análisis profundo de logs para causa raíz.',
        'Contacto técnico principal con aerolíneas en testabilidad y casos escalados.',
      ],
    },
    stack: ['Backend testing', 'Log analysis', 'SaaS integrations'],
  },
  {
    role: { en: 'QA Automation Engineer', es: 'QA Automation Engineer' },
    company: 'Zemoga',
    place: { en: 'Bogotá, Colombia', es: 'Bogotá, Colombia' },
    start: '2020-12',
    end: '2023-08',
    highlights: {
      en: [
        'QA for the DirecTV Roku native app: planning, resourcing and automation strategy.',
        'Led the migration from a legacy Node.js solution to Playwright for critical streaming flows.',
        'Designed the E2E strategy for SSO and session persistence across the streaming ecosystem.',
        'Maintained Selenium (Java/Node.js) UI and backend frameworks for Morningstar; introduced BDD and shift-left practices.',
      ],
      es: [
        'QA de la app nativa de DirecTV para Roku: planeación, recursos y estrategia de automatización.',
        'Lideré la migración de una solución legacy en Node.js a Playwright para flujos críticos de streaming.',
        'Diseñé la estrategia E2E de SSO y persistencia de sesión en el ecosistema de streaming.',
        'Mantuve frameworks Selenium (Java/Node.js) de UI y backend para Morningstar; introduje BDD y shift-left.',
      ],
    },
    stack: ['Playwright', 'TypeScript', 'Selenium', 'Java', 'Cucumber', 'Roku/OTT'],
  },
  {
    role: { en: 'Senior Test Automation Engineer', es: 'Senior Test Automation Engineer' },
    company: 'CSG International',
    place: { en: 'Bogotá, Colombia', es: 'Bogotá, Colombia' },
    start: '2020-02',
    end: '2020-10',
    highlights: {
      en: [
        'Designed the test strategy for a Journey Orchestration backend serving three global clients.',
        'Built a Cypress (TypeScript) framework from scratch reaching 90% regression coverage.',
        'Implemented Cucumber for testing AWS-hosted microservices.',
      ],
      es: [
        'Diseñé la estrategia de pruebas de un backend de Journey Orchestration para tres clientes globales.',
        'Construí desde cero un framework Cypress (TypeScript) con 90% de cobertura de regresión.',
        'Implementé Cucumber para probar microservicios alojados en AWS.',
      ],
    },
    stack: ['Cypress', 'TypeScript', 'Cucumber', 'AWS'],
  },
  {
    role: { en: 'QA Analyst', es: 'QA Analyst' },
    company: 'Huge Inc.',
    place: { en: 'Bogotá, Colombia', es: 'Bogotá, Colombia' },
    start: '2018-09',
    end: '2020-02',
    highlights: {
      en: ['Functional, UI and cross-browser QA for premium brands such as Revlon, ExxonMobil and Hublot.'],
      es: ['QA funcional, de UI y cross-browser para marcas premium como Revlon, ExxonMobil y Hublot.'],
    },
    stack: ['Selenium', 'JavaScript', 'Jenkins', 'BrowserStack'],
  },
  {
    role: { en: 'Senior QA Engineer', es: 'Senior QA Engineer' },
    company: 'IT Crowd',
    place: { en: 'Remote · Argentina', es: 'Remoto · Argentina' },
    start: '2018-05',
    end: '2018-09',
    highlights: {
      en: ['Built a mobile/UI automation framework with Ruby, Appium and Selenium following TDD.'],
      es: ['Construí un framework de automatización móvil/UI con Ruby, Appium y Selenium siguiendo TDD.'],
    },
    stack: ['Ruby', 'Appium', 'Selenium'],
  },
  {
    role: { en: 'Senior Functional & Automation QA', es: 'Senior Functional & Automation QA' },
    company: 'Prodigious Brand Logistics',
    place: { en: 'Bogotá, Colombia', es: 'Bogotá, Colombia' },
    start: '2015-06',
    end: '2018-04',
    highlights: {
      en: ['Features lead for the HELIOS Alliance (Renault, Nissan): test plans and Ruby/Selenium regression suites.'],
      es: ['Líder de features para la Alianza HELIOS (Renault, Nissan): planes de prueba y regresión con Ruby/Selenium.'],
    },
    stack: ['Ruby', 'Selenium'],
  },
];

export const skills: { group: L; items: string[] }[] = [
  { group: { en: 'Automation', es: 'Automatización' }, items: ['Playwright (SME)', 'Cypress', 'Selenium WebDriver', 'Appium', 'WebdriverIO'] },
  { group: { en: 'Languages', es: 'Lenguajes' }, items: ['TypeScript', 'JavaScript', 'Java', 'Python', 'Ruby'] },
  { group: { en: 'API & Security', es: 'API y Seguridad' }, items: ['REST', 'Microservices', 'Auth0', 'OAuth 2.0 / OIDC', 'SAML / SSO', 'RBAC', 'Postman', 'SQL'] },
  { group: { en: 'AI in Testing', es: 'IA en Testing' }, items: ['Playwright MCP', 'LLM evaluation', 'Promptfoo', 'Red teaming', 'LLM-as-a-judge'] },
  { group: { en: 'DevOps & Cloud', es: 'DevOps y Cloud' }, items: ['GitHub Actions', 'Jenkins', 'Docker', 'AWS', 'Microsoft Azure', 'Git'] },
  { group: { en: 'Practices', es: 'Prácticas' }, items: ['Test strategy', 'BDD / Gherkin', 'Shift-left', 'TDD', 'QA governance', 'Mentorship'] },
];

/** `lang`: the language of the certification's own name, marked up when it differs from the page. */
export const certifications: { name: string; issuer: string; lang: Lang }[] = [
  { name: 'ISTQB® Certified Tester – Foundation Level', issuer: 'iSQI', lang: 'en' },
  { name: 'AWS Certified AI Practitioner', issuer: 'Amazon Web Services', lang: 'en' },
  { name: 'Break Into AI Testing', issuer: 'Engenious University', lang: 'en' },
  { name: 'AI-powered QA: Automatización y Agentes en Software Testing', issuer: 'Udemy', lang: 'es' },
];

export interface Project {
  name: string;
  description: L;
  /** One-line summary for the CV (falls back to description). */
  cv?: L;
  tags: string[];
  repo?: string;
  demo?: string;
  status: 'live' | 'wip';
}

// Order = display order. "wip" cards come from the GitHub roadmap in planning/01-github-assessment.md.
export const projects: Project[] = [
  {
    name: 'julianbeta.github.io',
    cv: {
      en: 'Bilingual Astro portfolio that tests itself: Playwright E2E, axe-core accessibility and link checks gate every deploy.',
      es: 'Portafolio bilingüe en Astro que se prueba a sí mismo: E2E con Playwright, accesibilidad con axe-core y validación de enlaces antes de cada despliegue.',
    },
    description: {
      en: 'This website. Static Astro site that tests itself: Playwright E2E, axe accessibility checks and link validation run in GitHub Actions before every deploy.',
      es: 'Este sitio. Sitio estático en Astro que se prueba a sí mismo: E2E con Playwright, accesibilidad con axe y validación de enlaces en GitHub Actions antes de cada despliegue.',
    },
    tags: ['Astro', 'Playwright', 'axe-core', 'GitHub Actions'],
    repo: 'https://github.com/JulianBeta/JulianBeta.github.io',
    status: 'live',
  },
  {
    name: 'Playwright POM · Swag Labs',
    cv: {
      en: 'TypeScript BDD framework (Page Object Model): 99 scenarios on 3 browsers, visual and accessibility checks, 16 documented defects, CI-published report.',
      es: 'Framework BDD en TypeScript (Page Object Model): 99 escenarios en 3 navegadores, pruebas visuales y de accesibilidad, 16 defectos documentados, reporte publicado por CI.',
    },
    description: {
      en: 'TypeScript BDD framework (Page Object Model) for an e-commerce site: 99 scenarios on Chromium, Firefox and WebKit, visual regression, axe accessibility, page.clock for animated UI, and 16 documented defects tracked as expected-failure tests. CI publishes the report on every run.',
      es: 'Framework BDD en TypeScript (Page Object Model) para un e-commerce: 99 escenarios en Chromium, Firefox y WebKit, regresión visual, accesibilidad con axe, page.clock para UI animada y 16 defectos documentados como pruebas de fallo esperado. CI publica el reporte en cada ejecución.',
    },
    tags: ['Playwright', 'TypeScript', 'playwright-bdd', 'POM', 'GitHub Actions'],
    repo: 'https://github.com/JulianBeta/playwright-pom-saucedemo',
    demo: 'https://julianbeta.github.io/playwright-pom-saucedemo/',
    status: 'live',
  },
  {
    name: 'Coda · LLM Eval & Red Team',
    cv: {
      en: 'Promptfoo evals and red teaming for an LLM chatbot: Claude Haiku vs. Sonnet, LLM-as-a-judge rubrics, 376 generated attacks, CI that validates configs and reporting scripts.',
      es: 'Evals y red teaming con Promptfoo para un chatbot LLM: Claude Haiku vs. Sonnet, rúbricas LLM-as-a-judge, 376 ataques generados, CI que valida configs y scripts de reportes.',
    },
    description: {
      en: 'A music-composition coach chatbot evaluated and red-teamed with Promptfoo: Claude Haiku vs. Sonnet on music-theory accuracy, guardrails, LLM-as-a-judge rubrics and 376 generated attacks. CI runs the reporting-script unit tests and validates the configs without calling any model; a 90% quality gate applies only if an API key is added.',
      es: 'Un chatbot que asesora en composición musical, evaluado y sometido a red teaming con Promptfoo: Claude Haiku vs. Sonnet en precisión de teoría musical, guardrails, rúbricas LLM-as-a-judge y 376 ataques generados. El CI corre las pruebas unitarias de los scripts de reportes y valida las configs sin llamar a ningún modelo; el quality gate de 90% solo aplica si se agrega una API key.',
    },
    tags: ['Promptfoo', 'LLM-as-a-judge', 'Red teaming', 'Claude', 'CI'],
    repo: 'https://github.com/JulianBeta/composition-coach-llm-evals',
    demo: 'https://julianbeta.github.io/composition-coach-llm-evals/',
    status: 'wip',
  },
  {
    name: 'Playwright MCP · AI-assisted testing',
    description: {
      en: 'Generating tests from user stories with Playwright MCP and an LLM, plus self-healing locator experiments — with an honest write-up of what works and what flakes.',
      es: 'Generación de pruebas desde historias de usuario con Playwright MCP y un LLM, más experimentos de localizadores self-healing — con un análisis honesto de qué funciona y qué falla.',
    },
    tags: ['Playwright MCP', 'AI', 'TypeScript'],
    status: 'wip',
  },
  {
    name: 'OAuth / OIDC API Security Tests',
    description: {
      en: 'Playwright API suite for identity flows: token exchange, expiry, signature tampering, redirect-URI validation and an RBAC permission matrix.',
      es: 'Suite de API en Playwright para flujos de identidad: intercambio y expiración de tokens, manipulación de firmas, validación de redirect URI y matriz de permisos RBAC.',
    },
    tags: ['Playwright API', 'OAuth 2.0', 'OIDC', 'RBAC'],
    status: 'wip',
  },
];

export const languages: { name: L; level: L }[] = [
  { name: { en: 'Spanish', es: 'Español' }, level: { en: 'Native', es: 'Nativo' } },
  { name: { en: 'English', es: 'Inglés' }, level: { en: 'Fluent (professional)', es: 'Fluido (profesional)' } },
];

export interface Collaboration {
  client: string;
  kind: L;
  years: string;
  url: string;
  /** Only for public repos. */
  repo?: string;
  image: string;
  description: L;
  dev: string[];
  /** Only tools actually used; empty means no automated tests yet. */
  testing: string[];
}

// Freelance websites. Order = display order.
export const collaborations: Collaboration[] = [
  {
    client: 'Gloria Norato · Hair Design Studio',
    kind: { en: 'Hair design studio · Bogotá', es: 'Estudio de diseño capilar · Bogotá' },
    years: '2024 – 2026',
    url: 'https://glorianorato.netlify.app',
    repo: 'https://github.com/JulianBeta/gloria-norato-web',
    image: '/img/collab/gloria-norato.webp',
    description: {
      en: 'Rebuilt the studio site: WhatsApp booking with pre-filled messages, product catalog with brand filters, swipeable gallery, an Instagram feed served by a serverless function, and a map with directions. 37 automated tests run on desktop and mobile.',
      es: 'Reconstruí el sitio del estudio: reservas por WhatsApp con mensajes prellenados, catálogo con filtros por marca, galería deslizable, feed de Instagram servido por una función serverless y mapa con indicaciones. 37 pruebas automatizadas en escritorio y móvil.',
    },
    dev: ['React 19', 'Vite', 'Leaflet', 'Netlify Functions', 'Netlify Blobs', 'Instagram API'],
    testing: ['Playwright', 'axe-core', 'GitHub Actions'],
  },
  {
    client: 'Laura Moth · Tattoo Artist',
    kind: { en: 'Tattoo artist', es: 'Tatuadora' },
    years: '2024 – 2025',
    url: 'https://laumoth.com',
    repo: 'https://github.com/JulianBeta/laumoth_webpage',
    image: '/img/collab/laura-moth.webp',
    description: {
      en: 'Portfolio and shop for a neo-traditional tattoo artist: services (cover-ups, tattoos, piercing), a work gallery with touch carousels, and a shop that takes orders through WhatsApp.',
      es: 'Portafolio y tienda para una tatuadora neotradicional: servicios (cubrimientos, tatuajes, piercing), galería de trabajos con carruseles táctiles y una tienda que recibe pedidos por WhatsApp.',
    },
    dev: ['React', 'Vite', 'Swiper', 'ESLint'],
    testing: [],
  },
  {
    client: 'Juan Pablo Huston · Photography',
    kind: { en: 'Photographer & art director · Bogotá', es: 'Fotógrafo y director de arte · Bogotá' },
    years: '2026',
    url: 'https://juanpablohuston.com',
    image: '/img/collab/juan-pablo-huston.webp',
    description: {
      en: 'Photography and art-direction portfolio: a full-screen "swipe in any direction" entrance, personal-work and publication galleries, a links page and a contact form sent through a server-side email route.',
      es: 'Portafolio de fotografía y dirección de arte: entrada a pantalla completa para deslizar en cualquier dirección, galerías de trabajo personal y publicaciones, página de enlaces y formulario de contacto enviado por una ruta de correo en el servidor.',
    },
    dev: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Nodemailer', 'Netlify'],
    testing: [],
  },
];
