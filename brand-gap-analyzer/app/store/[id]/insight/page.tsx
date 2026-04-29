'use client'

import { use, useEffect, useState } from 'react'
import { MOCK_STORES, MOCK_INSIGHT } from '@/lib/mock-data'
import { InsightData, BrandCategory } from '@/lib/types'
import StoreSubNav from '@/components/ui/StoreSubNav'

interface Props { params: Promise<{ id: string }> }

const CATEGORY_EMOJI: Record<BrandCategory, string> = {
  '여성패션': '👗', '남성패션': '👔', '스포츠': '🏃', '아동': '🧒',
  '잡화': '👜', '뷰티': '💄', '리빙': '🛋️', '식음료': '🍽️', '기타': '🔖',
}
const RANK_MEDAL = ['🥇', '🥈', '🥉']

export default function StoreInsightPage({ params }: Props) {
  const { id } = use(params)
  const store = MOCK_STORES.find(s => s.store_id === id)
  const [data, setData] = useState<InsightData | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setTimeout(() => {
      setData(MOCK_INSIGHT[id] ?? null)
      setLoading(false)
    }, 1200)
  }, [id])

  async function regenerate() {
    setGenerating(true)
    await new Promise(r => setTimeout(r, 2000))
    setGenerating(false)
  }

  function copyInsight() {
    if (!data) return
    navigator.clipboard.writeText(data.insight)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!store) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-m)' }}>지점을 찾을 수 없습니다</div>

  return (
    <div>
      <StoreSubNav storeId={id} storeName={store.name} />

      {loading ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, padding: '40px 0', color: 'var(--text-m)' }}>
            <div className="spinner" />Claude API가 인사이트를 생성하는 중...
          </div>
          <div className="skeleton" style={{ height: 100, marginBottom: 16 }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 160 }} />)}
          </div>
        </div>
      ) : data ? (
        <div>
          {/* 한줄 인사이트 */}
          <div className="insight-box" style={{ padding: '20px', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div style={{ fontSize: 13, color: 'var(--text-m)', display: 'flex', alignItems: 'center', gap: 6 }}>
                ✨ AI 인사이트
                <span className="badge-sky">v{data.version}</span>
                <span style={{ fontSize: 11 }}>· {data.analyzed_at}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-secondary" style={{ padding: '4px 12px', fontSize: 12 }} onClick={copyInsight}>
                  {copied ? '✅ 복사됨' : '📋 복사'}
                </button>
                <button
                  className="btn-primary"
                  style={{ padding: '4px 12px', fontSize: 12 }}
                  onClick={regenerate}
                  disabled={generating}
                >
                  {generating ? <><span className="spinner" style={{ width: 12, height: 12, display: 'inline-block' }} /> 생성 중</> : '🔄 재생성'}
                </button>
              </div>
            </div>
            <div style={{ fontSize: 15, fontWeight: 'bold', color: 'var(--text)', lineHeight: 1.7 }}>
              {data.insight}
            </div>
          </div>

          {/* TOP 3 */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 'bold', fontSize: 15, marginBottom: 12 }}>🏆 추천 입점 카테고리 TOP 3</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {data.top3.map((item, i) => (
                <div
                  key={i}
                  className="card"
                  style={{
                    padding: '18px',
                    borderTop: `4px solid ${i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : '#CD7F32'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: 22 }}>{RANK_MEDAL[i]}</span>
                    <span style={{ fontSize: 20 }}>{CATEGORY_EMOJI[item.category]}</span>
                    <span style={{ fontWeight: 'bold', fontSize: 15 }}>{item.category}</span>
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <span style={{ fontSize: 11, color: 'var(--text-m)' }}>Gap 스코어</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                      <div className="bar-track" style={{ flex: 1, height: 10 }}>
                        <div style={{ height: '100%', width: `${item.gap_score}%`, background: 'var(--red)', borderRadius: 20 }} />
                      </div>
                      <span style={{ fontWeight: 'bold', color: 'var(--red)', fontSize: 16, minWidth: 30 }}>{item.gap_score.toFixed(0)}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text)', marginBottom: 6, lineHeight: 1.5 }}>{item.reason}</div>
                  <div style={{ fontSize: 11 }}>
                    <span style={{ color: 'var(--text-m)' }}>타깃: </span>
                    <span className="pill" style={{ fontSize: 11 }}>{item.target}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 주의 카테고리 */}
          {data.caution.length > 0 && (
            <div
              style={{
                background: 'var(--red-l)',
                border: '2.5px solid #FFCCCC',
                borderRadius: 'var(--radius)',
                padding: '18px 20px',
                marginBottom: 16,
              }}
            >
              <div style={{ fontWeight: 'bold', color: 'var(--red-d)', marginBottom: 10, fontSize: 14 }}>
                ⚠️ 주의 카테고리 (포화 위험)
              </div>
              {data.caution.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 6, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 16 }}>{CATEGORY_EMOJI[c.category]}</span>
                  <div>
                    <span style={{ fontWeight: 'bold', color: 'var(--red-d)', fontSize: 13 }}>{c.category}</span>
                    <div style={{ fontSize: 12, color: 'var(--red-d)', opacity: 0.85 }}>{c.reason}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ fontSize: 11, color: 'var(--text-m)', textAlign: 'right' }}>
            AI 엔진: Claude API Sonnet · 입력: 인구 요약 + Gap 스코어 + 현 브랜드 목록
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-m)' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>✨</div>
          <div>인사이트 데이터가 없습니다</div>
          <div style={{ fontSize: 12, marginTop: 6 }}>사람 분석과 상권 분석을 먼저 완료해주세요</div>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={regenerate}>인사이트 생성하기</button>
        </div>
      )}
    </div>
  )
}
