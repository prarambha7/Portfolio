import { useState } from 'react'
import { useReveal } from '../hooks/useReveal'
import { ArrowUpRight, Lock, ExternalLink, Globe } from 'lucide-react'

// ── Tech Icon SVGs (official brand icons) ──────────────────────────────────
const TechIcon: Record<string, JSX.Element> = {
  React: (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <circle cx="12" cy="12" r="2.139" fill="#61DAFB"/>
      <g stroke="#61DAFB" strokeWidth="1.1">
        <ellipse cx="12" cy="12" rx="10.5" ry="4"/>
        <ellipse cx="12" cy="12" rx="10.5" ry="4" transform="rotate(60 12 12)"/>
        <ellipse cx="12" cy="12" rx="10.5" ry="4" transform="rotate(120 12 12)"/>
      </g>
    </svg>
  ),

  TypeScript: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <rect width="24" height="24" rx="2" fill="#3178C6"/>
      <path
        fill="#fff"
        d="M13.44 12.77h2.13v-.87h-5.2v.87h2.12v6.1h.95v-6.1zM16.04 18.37c.41.23.93.37 1.57.37.62 0 1.12-.14 1.51-.42.39-.28.58-.67.58-1.16 0-.36-.1-.66-.3-.9-.2-.24-.56-.46-1.07-.65l-.74-.27c-.32-.12-.54-.24-.67-.37-.12-.12-.18-.28-.18-.46 0-.2.08-.36.23-.48.16-.12.38-.18.67-.18.27 0 .52.06.74.17.22.1.42.25.57.44l.59-.62a2.3 2.3 0 00-.84-.61 2.72 2.72 0 00-1.1-.22c-.57 0-1.04.15-1.4.44-.37.3-.55.68-.55 1.14 0 .37.1.68.3.93.2.24.55.46 1.04.63l.76.28c.32.12.55.24.67.36.12.13.18.3.18.5 0 .23-.09.41-.27.54-.18.13-.44.2-.77.2-.3 0-.59-.07-.86-.2a2.1 2.1 0 01-.7-.56l-.62.67c.22.28.51.5.86.63z"
      />
    </svg>
  ),

  'Node.js': (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="#339933"
        d="M11.998 1.01a.91.91 0 00-.455.12L3.28 5.898a.91.91 0 00-.455.79v9.624c0 .326.174.628.455.79l8.263 4.769a.91.91 0 00.91 0l8.263-4.77a.91.91 0 00.455-.789V6.688a.91.91 0 00-.455-.79L12.453 1.13a.91.91 0 00-.455-.12zm-.001 2.09l7.18 4.145v8.51l-7.18 4.146-7.179-4.145v-8.51L12 3.1z"
      />
      <path
        fill="#339933"
        d="M12 6.738c-2.9 0-4.36 1.236-4.36 3.056 0 2.07 1.606 2.634 4.213 2.893 2.474.244 2.66.61 2.66 1.1 0 .85-.682 1.21-2.286 1.21-2.014 0-2.457-.506-2.604-1.508a.238.238 0 00-.236-.203h-1.09a.238.238 0 00-.238.238c0 1.388.756 3.044 4.168 3.044 2.495 0 3.93-1.043 3.93-2.858 0-1.806-1.22-2.28-3.784-2.62-2.594-.344-2.703-.517-2.703-1.12 0-.498.222-1.159 1.95-1.159 1.565 0 2.143.338 2.382 1.392a.238.238 0 00.232.188h1.085c.066 0 .128-.027.174-.075a.238.238 0 00.064-.176c-.154-1.81-1.354-2.402-3.557-2.402z"
      />
    </svg>
  ),

  MongoDB: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="#47A248"
        d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.154-1.86-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"
      />
    </svg>
  ),

  Express: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="currentColor"
        d="M24 18.588a1.529 1.529 0 01-1.895-.72l-3.45-4.771-.5-.667-4.003 5.444a1.466 1.466 0 01-1.802.708l5.158-6.92-4.798-6.251a1.595 1.595 0 011.9.666l3.576 4.83 3.596-4.81a1.435 1.435 0 011.788-.668L21.708 10.7l-2.522 3.283a.666.666 0 000 .994l4.804 6.408c-.01-.02-.04-.046-.016-.799h.026zM.002 11.576l.42-2.075c1.154-4.103 5.858-5.81 9.094-3.27 1.895 1.489 2.368 3.597 2.275 5.973H1.116C.943 16.447 4.005 19.009 7.92 17.7a4.078 4.078 0 002.582-2.tuple.402.402 0 01.502-.14l1.314.587a.4.4 0 01.14.557 5.53 5.53 0 01-2.9 2.775c-3.91 1.496-8.274-.587-9.328-4.86-.ozzy079-.34-.129-.691-.157-1.043H.002zm1.143-2.409h9.358c-.057-3.156-2.145-5.239-4.488-5.109C3.23 4.172.93 6.289 1.145 9.167z"
      />
    </svg>
  ),

  Tailwind: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="#06B6D4"
        d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z"
      />
    </svg>
  ),

  HTML: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="#E34F26"
        d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z"
      />
    </svg>
  ),

  CSS: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="#1572B6"
        d="M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.003-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z"
      />
    </svg>
  ),

  JavaScript: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <rect width="24" height="24" fill="#F7DF1E"/>
      <path
        fill="#323330"
        d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z"
      />
    </svg>
  ),

  JWT: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="#000000"
        d="M10.2 0v6.456L12 8.928l1.8-2.472V0zm3.6 0v6.456l-1.8 2.472L10.2 6.456V0zM0 10.2h6.456l2.472 1.8-2.472 1.8H0zm24 0h-6.456l-2.472 1.8 2.472 1.8H24zM10.2 24v-6.456l1.8-2.472 1.8 2.472V24zm3.6 0v-6.456l-1.8-2.472-1.8 2.472V24z"
      />
      <path
        fill="#d63aff"
        d="M12 8.928l-1.8 2.472L12 13.872l1.8-2.472z"
      />
    </svg>
  ),

  'Context API': (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <circle cx="12" cy="12" r="2.5" fill="#61DAFB"/>
      <g stroke="#61DAFB" strokeWidth="1.1" fill="none">
        <ellipse cx="12" cy="12" rx="10.5" ry="4"/>
        <ellipse cx="12" cy="12" rx="10.5" ry="4" transform="rotate(60 12 12)"/>
        <ellipse cx="12" cy="12" rx="10.5" ry="4" transform="rotate(120 12 12)"/>
      </g>
    </svg>
  ),

  'OpenWeather API': (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="#EB6E4B"
        d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"
      />
    </svg>
  ),

  PostgreSQL: (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path
        fill="#336791"
        d="M23.11 15.4c-.19-.96-.69-1.57-1.47-1.73-.28-.06-.57-.06-.88-.03.2-.56.34-1.15.4-1.76.23-2.3-.36-4.43-1.65-5.98C17.9 4.14 15.76 3 13.37 3c-.93 0-1.79.16-2.54.46a5.1 5.1 0 00-.97-.09c-1.41 0-2.54.47-3.23 1.31C5.08 6 4.87 8.58 5.67 11.2c.1.33.22.66.36.97-.38.5-.64 1.09-.73 1.79-.24 1.73.37 3.03 1.65 3.54.16.06.33.1.5.12-.02.16-.03.33-.03.5 0 1.38.63 2.44 1.68 2.82.22.08.45.12.68.12.74 0 1.54-.32 2.27-.93.56.26 1.18.42 1.84.42.55 0 1.07-.11 1.54-.31a3.6 3.6 0 002.05.64c.24 0 .48-.03.7-.1 1.15-.33 1.87-1.38 1.96-2.81.01-.13.01-.26 0-.39.1-.03.19-.07.28-.11 1.04-.47 1.62-1.56 1.69-3.07z"
      />
      <path
        fill="#fff"
        d="M13.37 4.5c2 0 3.78.94 4.86 2.55 1.08 1.6 1.44 3.76.97 5.85-.15.67-.38 1.3-.68 1.87a.75.75 0 01-.13.2c-.34.43-.73.7-1.12.76-.5.08-.97-.13-1.32-.58a5.3 5.3 0 01-.67-1.35c-.1.34-.22.67-.36.97.37.36.6.82.63 1.32.05.77-.32 1.43-.95 1.67-.28.1-.58.1-.87.01a2.1 2.1 0 01-.32-.14 4.24 4.24 0 01-1.34.23c-.47 0-.9-.09-1.29-.26-.27.18-.57.28-.88.28-.52 0-1-.28-1.3-.78-.27-.44-.35-.97-.24-1.52v-.05c-.13-.01-.26-.04-.38-.09-.74-.28-1.1-1.13-.93-2.28.12-.88.55-1.55 1.17-1.92a8.1 8.1 0 01-.44-1.12c-.66-2.2-.47-4.42.5-5.73.53-.68 1.3-1.05 2.27-1.05.26 0 .53.03.8.09.63-.23 1.33-.38 2.03-.38zm1.87 8.4c.17.45.4.86.67 1.18.2.24.4.37.57.34.2-.03.42-.2.62-.47.26-.46.46-.98.6-1.54l.02-.1c.03-.15.06-.3.08-.45-.55.4-1.14.77-1.76 1.02l-.8.02zm-4.86-.46l.03.05c.14.23.32.43.53.59.2-.4.33-.82.37-1.26a5.09 5.09 0 01-1 .34l.07.28zm2.54.6c.37 0 .73-.05 1.08-.14a6.22 6.22 0 00-.04-.72c-.04-.37-.16-.7-.33-.95a1.1 1.1 0 00-.71-.5c-.29-.06-.57 0-.8.17-.22.17-.38.43-.46.77-.06.26-.07.53-.03.79.38.38.83.58 1.29.58z"
        opacity="0.9"
      />
    </svg>
  ),
}

interface Project {
  id: number
  title: string
  description: string
  tech: string[]
  features: string[]
  tag: string
  year: string
  github?: string
  live?: string
  private?: boolean
  client?: boolean 
}

const PROJECTS: Project[] = [
  // ── Live Client Work ──

{
    id: 1,
    title: 'Tenplast',
    description:
      'A corporate website for Ten Group’s pipes and tanks division, featuring a powerful admin system to manage products, blogs, and customer interactions efficiently.',
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    features: [
      'Advanced admin panel for products, blogs, and news',
      'Category, sub-category, and tag-based product system',
      'Product search and filtering functionality',
      'Customer enquiry and lead capture system',
    ],
    tag: 'Full Stack',
    year: '2026',
    live: 'https://tenixgroup.com/',
    client: true,
  },
{
    id: 2,
    title: 'Solukhumbu',
    description:
      'A full-stack e-commerce platform for clothing with product management, inventory tracking, and integrated payment solutions.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB'],
    features: [
      'Product creation and management system',
      'Inventory tracking',
      'Card payment integration',
    ],
    tag: 'Full Stack',
    year: '2025',
    live: 'https://test.soulkhumbu.com/',
    client: true,
  },
{
    id: 3,
    title: 'Shisha Shop Nepal',
    description:
      'An e-commerce platform for vape and shisha products in Nepal with a user-friendly shopping experience and a dedicated admin panel for product management.',
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    features: [
      'Admin panel for product and inventory management',
      'Search and filter by name and category',
      'Mobile-optimized shopping interface',
    ],
    tag: 'Full Stack',
    year: '2024',
    live: 'https://shishashopnepal.com/',
    client: true,
  },
{
    id: 4,
    title: 'Babal Amsterdam',
    description:
      'A modern restaurant website for a Nepali dining destination in Amsterdam. Designed for international visitors with a focus on user experience, featuring dynamic menu management, blog publishing, and an ambiance gallery.',
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    features: [
      'Admin panel for managing menu and blogs',
      'Reservation system with enable/disable control',
      'Responsive design optimized for all devices',
      'Location and contact integration',
    ],
    tag: 'Full Stack',
    year: '2025',
    live: 'https://www.babalamsterdam.nl/',
    client: true,
  },
{
    id: 5,
    title: 'AVSAA Collection',
    description:
      'An e-commerce platform for a fashion collection brand, digitizing product discovery, inventory tracking, and billing/order management for a seamless shopping and operations experience.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB'],
    features: [
      'Online product discovery and shopping experience',
      'Real-time inventory tracking',
      'Streamlined billing and order management',
      'End-to-end digital workflow for operations',
    ],
    tag: 'Full Stack',
    year: '2025',
    live: 'https://www.avsaacollection.com/',
    client: true,
  },

  // ── Personal Projects ──
{
    id: 6,
    title: 'Brew & Co. Cafe',
    description:
      'A modern, fully responsive cafe website built with the MERN stack, featuring a beautiful user-facing site with animations and a complete admin panel for managing menu items, cakes, categories, daily records, and customer inquiries.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind'],
    features: [
      'Menu, cake, and category management with Cloudinary uploads',
      'Daily income/expense tracking and net balance',
      'Customer inquiry workflow with status updates',
      'QR code linking directly to the menu section',
    ],
    tag: 'Full Stack',
    year: '2026',
    live: 'https://cafe-nine-theta.vercel.app/',
    github: 'https://github.com/prarambha7',
  },
{
    id: 7,
    title: 'Venus Dental',
    description:
      'A full-stack dental clinic website with an admin panel for managing appointments, finances, and pricing plans, featuring JWT authentication and a MongoDB-backed data store with an in-memory fallback.',
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    features: [
      'Appointment, finance, and pricing plan management',
      'Secure JWT-based admin authentication',
      'Rate limiting, Helmet security headers, and input sanitization',
      'In-memory data store fallback when MongoDB is unavailable',
    ],
    tag: 'Full Stack',
    year: '2026',
    live: 'https://venus-five-sage.vercel.app/',
    github: 'https://github.com/prarambha7',
  },
{
    id: 8,
    title: 'BizStyle Nepal',
    description:
      'A modern online magazine focused on business and lifestyle in Nepal, built with a clean editorial design and optimized reading experience.',
    tech: ['React', 'TypeScript', 'Tailwind'],
    features: [
      'Editorial-style layout',
      'Category and tag-based article browsing',
      'Mobile-first responsive design',
    ],
    tag: 'Frontend',
    year: '2025',
    live: 'https://www.bizstylenepal.com/',
    client: true,
  },
{
    id: 9,
    title: 'Portfolio Website',
    description:
      'A personal portfolio website showcasing projects and skills with a clean, modern design and smooth user interactions.',
    tech: ['React', 'TypeScript', 'Tailwind'],
    features: [
      'Scroll-based reveal animations',
      'Clean editorial typography',
      'Fully responsive design',
    ],
    tag: 'Frontend',
    year: '2025',
    github: 'https://github.com/prarambha7',
    live: '#',
  },
{
    id: 10,
    title: 'Balajee Manufacturing Pvt. Ltd.',
    description:
      'A static corporate website for home appliances and kitchenware, focused on product presentation and catalogue accessibility.',
    tech: ['React', 'JavaScript', 'Tailwind'],
    features: [
      'Responsive UI design',
      'PDF catalogue viewing system',
    ],
    tag: 'Frontend',
    year: '2024',
    live: 'https://balaji-two.vercel.app/',
    client: true,
  },
{
    id: 11,
    title: 'AgroTech',
    description:
      'A B2B platform connecting farmers and buyers with features like product management, authentication, and location-based services.',
    tech: ['React', 'Tailwind', 'JavaScript', 'PostgreSQL'],
    features: [
      'User authentication system',
      'Location-based product search',
      'Real-time weather data integration',
      'Clean and intuitive UI',
    ],
    tag: 'Full Stack',
    year: '2023',
    github: 'https://github.com/prarambha7',
  },
{
    id: 12,
    title: 'Mann Lake',
    description:
      'A simple social media UI project built for learning frontend fundamentals, including authentication screens and feed layout.',
    tech: ['JavaScript', 'Tailwind'],
    features: [
      'Login interface',
      'News feed UI layout',
    ],
    tag: 'Frontend',
    year: '2024',
    github: 'https://github.com/prarambha7',
  },
{
    id: 13,
    title: 'Summit Nepal',
    description:
      'A tourism and travel website with a modern UI, showcasing destinations, galleries, and contact features.',
    tech: ['React', 'JavaScript', 'Tailwind'],
    features: [
      'Image gallery',
      'Responsive layout',
      'Contact form',
    ],
    tag: 'Frontend',
    year: '2024',
    github: 'https://github.com/prarambha7',
  },
]
const TAGS = ['All', 'Client Work', 'Full Stack', 'Frontend']

const TAG_COLORS: Record<string, string> = {
  'Full Stack': 'text-violet-500 bg-violet-50',
  Frontend:    'text-sky-500 bg-sky-50',
  Backend:     'text-emerald-600 bg-emerald-50',
}

export default function Projects() {
  const [active, setActive] = useState('All')
  const headerRef = useReveal()
  const gridRef   = useReveal()

  const filtered =
    active === 'All'         ? PROJECTS :
    active === 'Client Work' ? PROJECTS.filter(p => p.client) :
    PROJECTS.filter(p => p.tag === active)

  const clientCount   = PROJECTS.filter(p => p.client).length
  const personalCount = PROJECTS.filter(p => !p.client).length

  return (
    <main className="bg-cream min-h-screen pt-28 pb-28 px-6 md:px-10 overflow-hidden">

      <div
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] opacity-[0.05] rounded-full"
        style={{ background: 'radial-gradient(ellipse, #f97316 0%, transparent 70%)' }}
      />

      <div className="max-w-5xl mx-auto">

        {/* ── Header ── */}
        <div ref={headerRef} className="reveal mb-14">
          <span className="font-mono text-xs tracking-[3px] uppercase text-accent mb-4 block">
            Selected work
          </span>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-5xl md:text-6xl font-bold text-ink tracking-tighter leading-tight">
                Projects
              </h1>
              <p className="mt-3 font-body text-ink-light text-base">
                {clientCount} live client sites &amp; {personalCount} personal projects
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => setActive(tag)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 font-mono text-xs tracking-widest uppercase rounded-full border transition-all duration-200 ${
                    active === tag
                      ? 'bg-ink text-cream border-ink shadow-sm'
                      : 'border-border text-muted hover:border-ink hover:text-ink bg-white/60'
                  }`}
                >
                  {tag}
                  {tag === 'Client Work' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-8 h-px bg-border" />
        </div>

        {/* ── Grid ── */}
        <div ref={gridRef} className="reveal grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(project => (
            <article
              key={project.id}
              className="group relative bg-white/70 backdrop-blur-sm border border-border rounded-3xl overflow-hidden flex flex-col hover:border-accent/40 hover:bg-white hover:shadow-md transition-all duration-300"
            >
              {/* Hover glow */}
              <div
                className="pointer-events-none absolute -bottom-8 -right-8 w-32 h-32 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500"
                style={{ background: '#f97316', filter: 'blur(30px)' }}
              />

              <div className="flex flex-col flex-1 p-7 gap-3">

                {/* Meta row */}
                <div className="flex items-center gap-2 flex-wrap">
                  {project.client && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[9px] tracking-widest uppercase text-orange-500 bg-orange-50">
                      <Globe className="w-2.5 h-2.5" /> Live Client
                    </span>
                  )}
                  <span className={`px-2.5 py-1 rounded-full font-mono text-[9px] tracking-widest uppercase ${TAG_COLORS[project.tag] ?? 'text-muted bg-border/30'}`}>
                    {project.tag}
                  </span>
                  <span className="font-mono text-xs text-muted ml-auto">{project.year}</span>
                </div>

                {/* Title */}
                <h3 className="font-display text-xl font-bold text-ink leading-snug group-hover:text-accent transition-colors duration-200">
                  {project.title}
                </h3>

                {/* Description */}
                <p className="font-body text-sm text-ink-light leading-relaxed">
                  {project.description}
                </p>

                {/* Tech icons */}
                <div className="flex items-center gap-2 flex-wrap">
                  {project.tech.slice(0, 5).map(t => (
                    <span
                      key={t}
                      title={t}
                      className="w-8 h-8 rounded-lg border border-border bg-cream flex items-center justify-center flex-shrink-0"
                    >
                      {TechIcon[t] ?? (
                        <span className="font-mono text-[8px] text-muted">{t.slice(0, 3)}</span>
                      )}
                    </span>
                  ))}
                </div>

                {/* Key features */}
                <div className="pt-3 border-t border-border">
                  <p className="font-mono text-[9px] tracking-[2px] uppercase text-muted mb-2">
                    Key Features
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {project.features.map(f => (
                      <li key={f} className="flex items-center gap-2 text-xs text-ink-light font-body">
                        <span className="text-emerald-500 text-[10px] flex-shrink-0">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
 
                {/* Action buttons */}
                <div className="flex gap-2 mt-auto pt-2">
                  {project.github && !project.private && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-border font-mono text-[10px] text-muted hover:border-ink hover:text-ink bg-white transition-all duration-200 hover:-translate-y-0.5"
                    >
                      GitHub <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                  {project.live && project.live !== '#' && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-ink text-cream font-mono text-[10px] hover:bg-accent transition-all duration-200 hover:-translate-y-0.5"
                    >
                      Visit site <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {project.private && (
                    <span className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-border font-mono text-[10px] text-muted bg-white/50 cursor-default">
                      <Lock className="w-3 h-3" /> Private
                    </span>
                  )}
                </div>

              </div>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center py-24 font-body text-muted">
            No projects in this category yet.
          </p>
        )}

      </div>
    </main>
  )
}