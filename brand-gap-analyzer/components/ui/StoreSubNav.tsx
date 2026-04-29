'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface Props { storeId: string; storeName: string }

export default function StoreSubNav({ storeId, storeName }: Props) {
  const pathname = usePathname()
  const base = `/store/${storeId}`

  const tabs = [
    { href: base, label: '👥 사람 분석' },
    { href: `${base}/market`, label: '🏪 상권 분석' },
    { href: `${base}/insight`, label: '✨ MD 인사이트' },
  ]

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ marginBottom: 12, color: 'var(--text-m)', fontSize: 13 }}>
        <Link href="/" style={{ color: 'var(--text-m)', textDecoration: 'none' }}>지점 목록</Link>
        {' › '}
        <span style={{ color: 'var(--pink-d)', fontWeight: 'bold' }}>{storeName}</span>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 4,
          background: 'white',
          border: '2.5px solid var(--bg3)',
          borderRadius: 'var(--radius)',
          padding: 4,
        }}
      >
        {tabs.map(({ href, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '8px 0',
                borderRadius: 14,
                fontSize: 13,
                color: active ? 'white' : 'var(--text)',
                background: active ? 'var(--pink)' : 'transparent',
                textDecoration: 'none',
                fontWeight: active ? 'bold' : 'normal',
                transition: 'background 0.15s',
              }}
            >
              {label}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
