/// <reference types="node" />
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { Portfolio } from './App'
import { Head, origin, pages } from './seo'

async function generate() {
  const template = await readFile('dist/index.html', 'utf8')
  const placeholder = /<title data-page(?:="")?>.*?<\/title>/
  if (!placeholder.test(template) || !template.includes('<div id="root"></div>')) {
    throw new Error('The Vite HTML template is missing the head or app placeholder.')
  }

  const paths = Object.keys(pages)
  for (const path of [...paths, '/404.html']) {
    const head = renderToStaticMarkup(<Head pathname={path} />)
    const app = renderToString(
      <StaticRouter location={path}>
        <Portfolio />
      </StaticRouter>,
    )
    const dir = path === '/404.html' ? 'dist' : join('dist', path)
    await mkdir(dir, { recursive: true })
    const html = template
      .replace('<html lang="en">', '<html lang="en" data-path="' + path + '">')
      .replace(placeholder, () => head)
      .replace('<div id="root"></div>', () => '<div id="root">' + app + '</div>')
    await writeFile(join(dir, path === '/404.html' ? '404.html' : 'index.html'), html)
  }

  const urls = paths.map((path) => '  <url><loc>' + origin + path + '</loc></url>').join('\n')
  await writeFile(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls +
      '\n</urlset>\n',
  )
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n')
  console.log('Rendered ' + paths.length + ' portfolio pages and 404.html')
}

generate().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
