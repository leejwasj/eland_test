'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MOCK_STORES } from '@/lib/mock-data'
import { Store } from '@/lib/types'

const REGIONS = ['전체', '수도권', '충청', '호남', '영남'] as const
const BRAND_TYPES = ['전체', 'NC', '뉴코아', '2001', '동아'] as const

const RECENT_STORES = ['NC_KANGSO', 'NC_BUCHEON', 'NC_BUSAN']

function CacheStatusDot({ status }: { status?: Store['cache_status'] }) {
  const map = {
    fresh: { color: '#7BBF5A', label: '최신' },
    stale: { color: '#FFD166', label: '만료임박' },
    none: { color: '#ccc', label: '미분석' },
  }
  const info = map[status ?? 'none']
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-m)' }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: info.color, display: 'inline-block' }} />
      {info.label}
    </span>
  )
}

function StoreCard({ store }: { store: Store }) {
  return (
    <Link href={`/store/${store.store_id}`} style={{ textDecoration: 'none' }}>
      <div
        className="card"
        style={{
          padding: '14px 16px',
          transition: 'transform 0.15s, box-shadow 0.15s',
        }}
        onMouseEnter={e => {
          ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
          ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 0 var(--bg3)'
        }}
        onMouseLeave={e => {
          ;(e.currentTarget as HTMLDivElement).style.transform = ''
          ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 3px 0 var(--bg3)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
          <div style={{ fontWeight: 'bold', fontSize: 14, color: 'var(--text)' }}>{store.name}</div>
          <span className="badge-sky" style={{ fontSize: 10 }}>{store.brand_type}</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-m)', marginBottom: 6 }}>{store.address}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <CacheStatusDot status={store.cache_status} />
          {store.last_analyzed && (
            <span style={{ fontSize: 11, color: 'var(--text-m)' }}>분석: {store.last_analyzed}</span>
          )}
        </div>
      </div>
    </Link>
  )
}

export default function HomePage() {
  const [region, setRegion] = useState<(typeof REGIONS)[number]>('전체')
  const [brandType, setBrandType] = useState<(typeof BRAND_TYPES)[number]>('전체')
  const [search, setSearch] = useState('')

  const recentStores = RECENT_STORES.map(id => MOCK_STORES.find(s => s.store_id === id)).filter(Boolean) as Store[]

  const filtered = MOCK_STORES.filter(s => {
    if (region !== '전체' && s.region !== region) return false
    if (brandType !== '전체' && s.brand_type !== brandType) return false
    if (search && !s.name.includes(search) && !s.address.includes(search)) return false
    return true
  })

  return (
    <div>
      {/* Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, var(--pink-xl) 0%, white 100%)',
          padding: '20px 24px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div style={{ fontSize: 48 }}>🌸</div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 'bold', color: 'var(--pink-d)' }}>Brand Gap Analyzer</div>
          <div style={{ fontSize: 13, color: 'var(--text-m)' }}>이랜드리테일 특정매입팀 · 43개점 상권 공백 진단</div>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: 28, fontWeight: 'bold', color: 'var(--pink)' }}>43</div>
          <div style={{ fontSize: 12, color: 'var(--text-m)' }}>관리 지점</div>
        </div>
      </div>

      {/* Recent */}
      {recentStores.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 13, color: 'var(--text-m)', marginBottom: 10 }}>⏱️ 최근 조회</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {recentStores.map(store => (
              <Link
                key={store.store_id}
                href={`/store/${store.store_id}`}
                style={{ textDecoration: 'none' }}
              >
                <div
                  style={{
                    background: 'white',
                    border: '2px solid var(--pink-l)',
                    borderRadius: 14,
                    padding: '6px 14px',
                    fontSize: 13,
                    color: 'var(--pink-d)',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  {store.name}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div style={{ marginBottom: 16 }}>
        <input
          type="text"
          placeholder="🔍  지점명 또는 주소 검색..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 16px',
            border: '2.5px solid var(--bg3)',
            borderRadius: 'var(--radius)',
            fontSize: 14,
            fontFamily: 'Jua, sans-serif',
            color: 'var(--text)',
            background: 'white',
            outline: 'none',
          }}
          onFocus={e => (e.target.style.borderColor = 'var(--pink)')}
          onBlur={e => (e.target.style.borderColor = 'var(--bg3)')}
        />
      </div>

      {/* Region Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 12, flexWrap: 'wrap' }}>
        {REGIONS.map(r => (
          <button
            key={r}
            onClick={() => setRegion(r)}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '2px solid var(--bg3)',
              background: region === r ? 'var(--pink)' : 'white',
              color: region === r ? 'white' : 'var(--text)',
              fontSize: 13,
              fontFamily: 'Jua, sans-serif',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {r}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          {BRAND_TYPES.map(b => (
            <button
              key={b}
              onClick={() => setBrandType(b)}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '2px solid var(--bg3)',
                background: brandType === b ? 'var(--sky-d)' : 'white',
                color: brandType === b ? 'white' : 'var(--text)',
                fontSize: 12,
                fontFamily: 'Jua, sans-serif',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Store Grid */}
      <div style={{ fontSize: 12, color: 'var(--text-m)', marginBottom: 12 }}>
        {filtered.length}개 지점
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 12,
        }}
      >
        {filtered.map(store => (
          <StoreCard key={store.store_id} store={store} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-m)' }}>
          🔍 검색 결과가 없습니다
        </div>
      )}
    </div>
  )
}
