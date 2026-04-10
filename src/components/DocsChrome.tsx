import Link from 'next/link'
import React from 'react'

import type { PublishedPageSummary } from '@/lib/pages/queries'

import { DocsSearch } from '@/components/DocsSearch.client'
import { LogoutButton } from '@/components/LogoutButton.client'

function NavBranch(args: {
  page: PublishedPageSummary
  pages: PublishedPageSummary[]
  hrefForPage: (p: PublishedPageSummary) => string
}): React.ReactNode {
  const { page, pages, hrefForPage } = args
  const kids = pages
    .filter((p) => p.parent != null && String(p.parent) === String(page.id))
    .sort((a, b) => (a.navOrder ?? 0) - (b.navOrder ?? 0))

  return (
    <li>
      <Link href={ hrefForPage(page) }>{page.title}</Link>
      {kids.length > 0 ? (
        <ul className="docNavNested">
          {kids.map((k) => (
            <NavBranch key={ String(k.id) } hrefForPage={ hrefForPage } page={ k } pages={ pages } />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

export function DocsChrome(args: {
  children: React.ReactNode
  pages: PublishedPageSummary[]
  hrefForPage: (p: PublishedPageSummary) => string
  showLogout: boolean
}): React.ReactNode {
  const { children, pages, hrefForPage, showLogout } = args
  const roots = pages
    .filter((p) => p.parent == null)
    .sort((a, b) => (a.navOrder ?? 0) - (b.navOrder ?? 0))

  return (
    <div className="docShell">
      <aside className="docAside">
        <div className="docAsideHeader">
          <Link className="docBrand" href="/docs">
            Docs
          </Link>
          <LogoutButton visible={ showLogout } />
        </div>
        <DocsSearch />
        <nav className="docNav" aria-label="Documentation">
          <ul>
            {roots.map((p) => (
              <NavBranch key={ String(p.id) } hrefForPage={ hrefForPage } page={ p } pages={ pages } />
            ))}
          </ul>
        </nav>
      </aside>
      <div className="docMain">{children}</div>
    </div>
  )
}
