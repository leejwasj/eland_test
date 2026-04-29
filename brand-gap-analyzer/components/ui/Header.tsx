'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/', label: '🏠 지점 선택' },
  { href: '/import', label: '📥 CSV Import' },
  { href: '/compare', label: '📊 지점 비교' },
  { href: '/settings', label: '⚙️ 설정' },
]

export default function Header() {
  const pathname = usePathname()

  return (
    <header style={{ background: 'white', borderBottom: '2.5px solid var(--bg3)', boxShadow: '0 2px 0 var(--bg3)' }}>
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between" style={{ height: 56 }}>
        <Link href="/" className="flex items-center gap-2 no-underline">
          <span style={{ fontSize: 22 }}>🌸</span>
          <span style={{ fontSize: 'clamp(14px, 3vw, 18px)', fontWeight: 'bold', color: 'var(--pink-d)' }}>
            Brand Gap Analyzer
          </span>
          <span className="badge-sky hidden sm:inline">v3.0</span>
        </Link>

        <nav className="flex items-center gap-1">
          {NAV.map(({ href, label }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 13,
                  color: active ? 'white' : 'var(--text)',
                  background: active ? 'var(--pink)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'background 0.15s',
                }}
              >
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
