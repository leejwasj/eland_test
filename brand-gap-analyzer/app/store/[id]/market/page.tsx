'use client'

import { use, useEffect, useState } from 'react'
import { MOCK_STORES, MOCK_GAP_SCORES, MOCK_BRANDS } from '@/lib/mock-data'
import { GapScore, BrandCategory } from '@/lib/types'
import StoreSubNav from '@/components/ui/StoreSubNav'

interface Props { params: Promise<{ id: string }> }

const CATEGORY_EMOJI: Record<BrandCategory, string> = {
  '여성패션': '👗', '남성패션': '👔', '스포츠': '🏃', '아동': '🧒',
  '잡화': '👜', '뷰티': '💄', '리빙': '🛋️', '식음료': '🍽️', '기타': '🔖',
}

function GapBar({ score }: { score: GapScore }) {
  const gradeColor = { high: 'var(--red)', medium: 'var(--yellow-d)', low: 'var(--green)' }
  const gradeLabel = { high: '공백 높음', medium: '공백 중간', low: '공백 낮음' }
  const badgeClass = { high: 'badge-high', medium: 'badge-medium', low: 'badge-low' }
  const pct = Math.max(0, Math.min(100, score.gap_score))

  return (
    <div style={{ padding: '10px 0', borderBottom: '1px solid var(--bg2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 18 }}>{CATEGORY_EMOJI[score.category]}</span>
        <span style={{ fontWeight: 'bold', fontSize: 14, flex: 1 }}>{score.category}</span>
        <span className={badgeClass[score.grade]}>{gradeLabel[score.grade]}</span>
        <span style={{ fontSize: 16, fontWeight: 'bold', color: gradeColor[score.grade], minWidth: 36, textAlign: 'right' }}>
          {score.gap_score.toFixed(0)}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <div className="bar-track" style={{ flex: 1 }}>
          <div style={{ height: '100%', width: `${pct}%`, background: gradeColor[score.grade], borderRadius: 20, transition: 'width 0.8s ease' }} />
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-m)', display: 'flex', gap: 8, minWidth: 160 }}>
          <span>수요 <strong>{score.demand_index}</strong></span>
          <span>공급 <strong>{score.supply_index}</strong></span>
        </div>
      </div>
    </div>
  )
}

export default function StoreMarketPage({ params }: Props) {
  const { id } = use(params)
  const store = MOCK_STORES.find(s => s.store_id === id)
  const [loading, setLoading] = useState(true)
  const [scores, setScores] = useState<GapScore[]>([])
  const [radius, setRadius] = useState<'500m' | '1km'>('1km')

  useEffect(() => {
    setLoading(true)
    setTimeout(() => {
      const raw = MOCK_GAP_SCORES[id] ?? []
      setScores([...raw].sort((a, b) => b.gap_score - a.gap_score))
      setLoading(false)
    }, 900)
  }, [id, radius])

  const brands = MOCK_BRANDS.filter(b => b.store_id === id)
  const highCount = scores.filter(s => s.grade === 'high').length
  const lowCount = scores.filter(s => s.grade === 'low').length

  if (!store) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-m)' }}>지점을 찾을 수 없습니다</div>

  return (
    <div>
      <StoreSubNav storeId={id} storeName={store.name} />

      {/* Radius toggle */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16, gap: 8 }}>
        {(['500m', '1km'] as const).map(r => (
          <button
            key={r}
            onClick={() => setRadius(r)}
            style={{
              padding: '6px 16px',
              borderRadius: 'var(--radius-sm)',
              border: '2px solid var(--bg3)',
              background: radius === r ? 'var(--pink)' : 'white',
              color: radius === r ? 'white' : 'var(--text)',
              fontSize: 13,
              fontFamily: 'Jua, sans-serif',
              cursor: 'pointer',
            }}
          >
            반경 {r}
          </button>
        ))}
      </div>

      {loading ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, padding: '40px 0', color: 'var(--text-m)' }}>
            <div className="spinner" />소진공 API에서 상권 데이터 불러오는 중...
          </div>
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 64, marginBottom: 8 }} />)}
        </div>
      ) : scores.length > 0 ? (
        <div>
          {/* Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
            <div className="card" style={{ padding: '14px', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-m)' }}>공백 높음</div>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--red)' }}>{highCount}</div>
              <div style={{ fontSize: 11, color: 'var(--text-m)' }}>카테고리</div>
            </div>
            <div className="card" style={{ padding: '14px', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-m)' }}>분석 카테고리</div>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--text)' }}>{scores.length}</div>
              <div style={{ fontSize: 11, color: 'var(--text-m)' }}>개</div>
            </div>
            <div className="card" style={{ padding: '14px', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-m)' }}>공백 낮음</div>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--green-d)' }}>{lowCount}</div>
              <div style={{ fontSize: 11, color: 'var(--text-m)' }}>카테고리</div>
            </div>
          </div>

          {/* Gap Scores */}
          <div className="card" style={{ padding: '20px', marginBottom: 16 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 4, fontSize: 15 }}>📊 카테고리별 Gap 스코어</div>
            <div style={{ fontSize: 12, color: 'var(--text-m)', marginBottom: 16 }}>
              Gap Score = 수요지수 × 0.7 − 공급지수 × 0.3 (반경 {radius})
            </div>
            {scores.map((s, i) => <GapBar key={i} score={s} />)}
          </div>

          {/* Current brands */}
          {brands.length > 0 && (
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: 12, fontSize: 15 }}>🏷️ 현 입점 브랜드</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {brands.map((b, i) => (
                  <span key={i} className="pill">{b.brand_name}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-m)' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🏪</div>
          <div>상권 분석 데이터가 없습니다</div>
          <button className="btn-primary" style={{ marginTop: 16 }}>분석 시작하기</button>
        </div>
      )}
    </div>
  )
}
