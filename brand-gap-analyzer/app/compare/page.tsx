'use client'

import { useState } from 'react'
import { MOCK_STORES, MOCK_GAP_SCORES } from '@/lib/mock-data'
import { BrandCategory } from '@/lib/types'

const CATEGORIES: BrandCategory[] = ['여성패션', '남성패션', '스포츠', '아동', '잡화', '뷰티', '리빙', '식음료', '기타']
const COLORS = ['var(--pink)', 'var(--sky-d)', 'var(--green)', 'var(--yellow-d)']

export default function ComparePage() {
  const [selected, setSelected] = useState<string[]>([])

  function toggle(id: string) {
    setSelected(prev => {
      if (prev.includes(id)) return prev.filter(s => s !== id)
      if (prev.length >= 4) return prev
      return [...prev, id]
    })
  }

  const selectedStores = selected.map(id => MOCK_STORES.find(s => s.store_id === id)).filter(Boolean)

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 'bold', color: 'var(--pink-d)', marginBottom: 6 }}>📊 지점 비교</h1>
        <p style={{ fontSize: 13, color: 'var(--text-m)' }}>최대 4개 지점의 Gap 스코어를 동시에 비교합니다</p>
      </div>

      {/* Store picker */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 12 }}>
          지점 선택 ({selected.length}/4)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {MOCK_STORES.map(store => {
            const idx = selected.indexOf(store.store_id)
            const isSelected = idx >= 0
            return (
              <button
                key={store.store_id}
                onClick={() => toggle(store.store_id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: `2px solid ${isSelected ? COLORS[idx] : 'var(--bg3)'}`,
                  background: isSelected ? `${COLORS[idx]}22` : 'white',
                  color: isSelected ? COLORS[idx] : 'var(--text)',
                  fontFamily: 'Jua, sans-serif',
                  fontSize: 13,
                  cursor: 'pointer',
                  fontWeight: isSelected ? 'bold' : 'normal',
                  transition: 'all 0.15s',
                }}
              >
                {isSelected && <span style={{ marginRight: 4 }}>✓</span>}
                {store.name}
              </button>
            )
          })}
        </div>
      </div>

      {selected.length < 2 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-m)' }}>
          📌 위에서 2개 이상의 지점을 선택하세요
        </div>
      ) : (
        <div className="card" style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--bg)', borderBottom: '2px solid var(--bg3)' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text-m)' }}>카테고리</th>
                {selectedStores.map((store, i) => store && (
                  <th key={store.store_id} style={{ padding: '12px 16px', textAlign: 'center', color: COLORS[i] }}>
                    {store.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CATEGORIES.map(cat => {
                const scores = selected.map(id => {
                  const gs = MOCK_GAP_SCORES[id]
                  return gs?.find(g => g.category === cat)?.gap_score ?? null
                })
                const max = Math.max(...scores.filter(Boolean) as number[])
                return (
                  <tr key={cat} style={{ borderBottom: '1px solid var(--bg2)' }}>
                    <td style={{ padding: '10px 16px', fontWeight: 'bold' }}>{cat}</td>
                    {scores.map((score, i) => (
                      <td key={i} style={{ padding: '10px 16px', textAlign: 'center' }}>
                        {score !== null ? (
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                              <div style={{ width: 60, height: 8, background: 'var(--bg2)', borderRadius: 20, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${score}%`, background: COLORS[i], borderRadius: 20 }} />
                              </div>
                              <span style={{
                                fontWeight: score === max ? 'bold' : 'normal',
                                color: score === max ? COLORS[i] : 'var(--text)',
                              }}>
                                {score.toFixed(0)}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-m)', fontSize: 11 }}>—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
