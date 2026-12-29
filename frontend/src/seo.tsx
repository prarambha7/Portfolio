import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { SOCIAL_LINKS } from './components/socials'
import { PROJECTS } from './projects'

export const pages = {
  '/': {
    title: 'Prarambha Khadka | Full-Stack Developer in Nepal',
    description:
      'I’m Prarambha Khadka, a full-stack developer in Lalitpur, Nepal. Explore the online stores, booking systems and business software I build with React and Node.js.',
    type: 'ProfilePage',
  },
  '/projects/': {
    title: 'Web Development Projects | Prarambha Khadka',
    description:
      'Explore Prarambha Khadka’s web projects, from MotoCore ERP for vehicle dealerships in Nepal to restaurant reservations for Babal Amsterdam.',
    type: 'CollectionPage',
  },
  '/contact/': {
    title: 'Contact Prarambha Khadka | Full-Stack Developer',
    description:
      'Have a website, web app or development role in mind? Contact Prarambha Khadka, a full-stack developer based in Lalitpur, Nepal.',
    type: 'ContactPage',
  },
} as const
type Page = keyof typeof pages
export const origin = 'https://prarambhakhadka.com.np'
const name = 'Prarambha Khadka'
const shareAlt = 'Prarambha Khadka, full-stack developer in Lalitpur, Nepal, with Patan Durbar Square at sunset'

function structuredData(path: Page) {
  const page = pages[path]
  const person = {
    '@type': 'Person',
    '@id': origin + '/#prarambha',
    name,
    url: origin + '/',
    image: origin + '/prarambha.jpg',
    jobTitle: 'Full-stack developer',
    homeLocation: { '@type': 'City', name: 'Lalitpur', containedInPlace: { '@type': 'Country', name: 'Nepal' } },
    knowsAbout: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    sameAs: SOCIAL_LINKS.map((link) => link.url),
  }
  const website = {
    '@type': 'WebSite',
    '@id': origin + '/#website',
    name,
    url: origin + '/',
    author: { '@id': person['@id'] },
  }
  const mainEntity =
    path === '/projects/'
      ? {
          '@type': 'ItemList',
          numberOfItems: PROJECTS.length,
          itemListElement: PROJECTS.map(({ id, title, description }, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'CreativeWork',
              name: title,
              description,
              url: origin + path + '#project-' + id,
              author: { '@id': person['@id'] },
            },
          })),
        }
      : { '@id': person['@id'] }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      website,
      person,
      {
        '@type': page.type,
        url: origin + path,
        name: page.title,
        description: page.description,
        inLanguage: 'en',
        isPartOf: { '@id': website['@id'] },
        mainEntity,
      },
    ],
  }
}

// The server renders this into the document head. React takes over on navigation.
export function Head({ pathname }: { pathname: string }) {
  const path = pathname.replace(/\/*$/, '/') as Page
  const page = pages[path]
  if (!page)
    return (
      <>
        <title data-page="">{'Page not found | ' + name}</title>
        <meta data-page="" name="robots" content="noindex" />
      </>
    )

  const image = origin + '/portfolio.jpg'
  const schema = JSON.stringify(structuredData(path)).replace(/</g, '\\u003c')
  return (
    <>
      <title data-page="">{page.title}</title>
      <meta data-page="" name="description" content={page.description} />
      <meta data-page="" name="author" content={name} />
      <meta data-page="" name="robots" content="index,follow,max-image-preview:large" />
      <link data-page="" rel="canonical" href={origin + path} />
      <meta data-page="" property="og:type" content="website" />
      <meta data-page="" property="og:site_name" content={name} />
      <meta data-page="" property="og:title" content={page.title} />
      <meta data-page="" property="og:description" content={page.description} />
      <meta data-page="" property="og:url" content={origin + path} />
      <meta data-page="" property="og:image" content={image} />
      <meta data-page="" property="og:image:type" content="image/jpeg" />
      <meta data-page="" property="og:image:width" content="1200" />
      <meta data-page="" property="og:image:height" content="630" />
      <meta data-page="" property="og:image:alt" content={shareAlt} />
      <meta data-page="" name="twitter:card" content="summary_large_image" />
      <meta data-page="" name="twitter:title" content={page.title} />
      <meta data-page="" name="twitter:description" content={page.description} />
      <meta data-page="" name="twitter:image" content={image} />
      <meta data-page="" name="twitter:image:alt" content={shareAlt} />
      <script data-page="" type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  )
}

export function PageMetadata() {
  const { pathname } = useLocation()
  const [managed, setManaged] = useState(false)
  useEffect(() => {
    // Leave the prerendered metadata intact until a different page is opened.
    if (managed || document.documentElement.dataset.path === pathname) return
    document.head.querySelectorAll('[data-page]').forEach((tag) => tag.remove())
    setManaged(true)
  }, [pathname, managed])
  return managed ? createPortal(<Head pathname={pathname} />, document.head) : null
}
