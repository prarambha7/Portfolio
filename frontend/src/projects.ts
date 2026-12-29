export interface Project {
  id: number
  title: string
  description: string
  tech: string[]
  features: string[]
  tag: string
  year?: string
  github?: string
  live?: string
  /** The site is down. Its link is hidden until this is removed. */
  offline?: boolean
  client?: boolean
  /** A few words for the list on the home page. */
  kind: string
  preview?: { image: string; alt: string; phone?: string }
}

export const PROJECTS: Project[] = [
  {
    id: 14,
    title: 'MotoCore ERP',
    kind: 'Vehicle showroom software',
    preview: { image: 'motocore', phone: 'motocore-app', alt: 'MotoCore showroom dashboard with the sales funnel, finances and vehicle inventory' },
    description:
      'Automotive software for dealerships and workshops in Nepal. Teams can follow a bike from the first inquiry through booking, delivery and ownership transfer.',
    tech: [],
    features: [
      'Showroom inquiries, bookings and vehicle stock by VIN',
      'Workshop job cards linked to spare parts inventory',
      'Used vehicle valuations and reconditioning costs',
    ],
    tag: 'Automotive ERP',
    live: 'https://www.motocoreerp.com/',
  },
  {
    id: 1,
    title: 'Tenplast',
    kind: 'Pipes and tanks catalogue',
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
    offline: true,
    client: true,
  },
  {
    id: 2,
    title: 'Solukhumbu',
    kind: 'Clothing store',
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
    offline: true,
    client: true,
  },
  {
    id: 3,
    title: 'Shisha Shop Nepal',
    kind: 'Vape and shisha store',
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
    offline: true,
    client: true,
  },
  {
    id: 4,
    title: 'Babal Amsterdam',
    kind: 'Restaurant and reservations',
    preview: { image: 'babal', alt: 'Babal Amsterdam restaurant homepage with a plate of momos and a link to the menu' },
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
    kind: 'Fashion store',
    preview: { image: 'avsaa', alt: 'AVSAA Collection storefront featuring the fashion collection and shopping link' },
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

  {
    id: 6,
    title: 'Brew & Co. Cafe',
    kind: 'Café site and admin',
    preview: { image: 'brew', alt: 'Brew & Co. Cafe homepage showing café seating and the menu link' },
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
    kind: 'Dental clinic site and admin',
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
    kind: 'Online magazine',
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
    offline: true,
    client: true,
  },
  {
    id: 9,
    title: 'Portfolio Website',
    kind: 'This site',
    description:
      'Scroll over the rooftops of Lalitpur as the sun sets and the city lights come on.',
    tech: ['React', 'TypeScript', 'Three.js', 'GLSL'],
    features: [
      'A 3D city tour with animated pigeons, floating lanterns and a starry night sky',
      'Procedural architecture inspired by Patan Durbar Square',
      'Project archive with category filters',
      'Reduced motion and a static fallback for devices without WebGL',
    ],
    tag: 'Frontend',
    year: '2025',
    github: 'https://github.com/prarambha7',
    live: '/',
  },
  {
    id: 10,
    title: 'Balajee Manufacturing Pvt. Ltd.',
    kind: 'Kitchenware catalogue',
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
    kind: 'Marketplace for farmers and buyers',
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
    kind: 'Social media interface',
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
    kind: 'Travel and tourism site',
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
