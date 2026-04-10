'use client'

import Link from 'next/link'
import React, { useCallback, useEffect, useState } from 'react'

type Hit = { id: string; title: string; slugSegments?: string[] }

function hitHref(hit: Hit): string {
  if (!hit.slugSegments?.length) {
    return '/docs'
  }
  return `/docs/${ hit.slugSegments.join('/') }`
}

export function DocsSearch() {
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<Hit[]>([])
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  const runSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setHits([])
      return
    }
    setStatus('loading')
    try {
      const res = await fetch(`/api/search?q=${ encodeURIComponent(q) }`)
      if (!res.ok) {
        setStatus('error')
        setHits([])
        return
      }
      const data = (await res.json()) as { hits?: Hit[] }
      setHits(data.hits ?? [])
      setStatus('idle')
    } catch {
      setStatus('error')
      setHits([])
    }
  }, [])

  useEffect(() => {
    const t = setTimeout(() => {
      void runSearch(query)
    }, 200)
    return () => clearTimeout(t)
  }, [query, runSearch])

  return (
    <div className="docSearch">
      <label className="docSearchLabel" htmlFor="doc-search-q">
        Search
      </label>
      <input
        autoComplete="off"
        className="docSearchInput"
        id="doc-search-q"
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search docs…"
        type="search"
        value={ query }
      />
      {open && (query.trim() || hits.length > 0) ? (
        <div className="docSearchResults" role="listbox">
          {status === 'loading' ? <div className="docSearchMuted">Searching…</div> : null}
          {status === 'error' ? (
            <div className="docSearchMuted">Search unavailable. Is Meilisearch running?</div>
          ) : null}
          {hits.map((h) => (
            <Link
              className="docSearchHit"
              href={ hitHref(h) }
              key={ h.id }
              onClick={() => {
                setOpen(false)
                setQuery('')
              }}
              role="option"
            >
              {h.title}
            </Link>
          ))}
          {query.trim() && hits.length === 0 && status === 'idle' ? (
            <div className="docSearchMuted">No results</div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
