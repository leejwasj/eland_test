'use client'

import { useState, useRef } from 'react'
import { StoreBrand, BrandCategory } from '@/lib/types'

const CATEGORIES: BrandCategory[] = ['여성패션', '남성패션', '스포츠', '아동', '잡화', '뷰티', '리빙', '식음료', '기타']

interface ImportRow extends Partial<StoreBrand> {
  raw_name: string
  row_index: number
}

export default function ImportPage() {
  const [rows, setRows] = useState<ImportRow[]>([])
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  async function processFile(file: File) {
    const text = await file.text()
    const lines = text.split('\n').filter(l => l.trim())
    const header = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
    const dataLines = lines.slice(1)

    const parsed: ImportRow[] = dataLines.map((line, i) => {
      const cols = line.split(',').map(c => c.trim().replace(/"/g, ''))
      const obj: Record<string, string> = {}
      header.forEach((h, idx) => { obj[h] = cols[idx] ?? '' })
      return {
        row_index: i,
        raw_name: obj['브랜드명'] ?? obj['brand_name'] ?? cols[2] ?? '',
        store_id: obj['지점명'] ?? obj['store_id'] ?? cols[0] ?? '',
        floor: parseInt(obj['층'] ?? obj['floor'] ?? '1') || 1,
        category: undefined,
        ai_confidence: undefined,
        ai_reason: undefined,
        is_manually_edited: false,
        imported_at: new Date().toISOString().slice(0, 10),
      }
    }).filter(r => r.raw_name)

    setRows(parsed)
    await classifyWithAI(parsed)
  }

  async function classifyWithAI(input: ImportRow[]) {
    if (!input.length) return
    setLoading(true)

    const BATCH = 30
    const results = [...input]

    for (let i = 0; i < input.length; i += BATCH) {
      const batch = input.slice(i, i + BATCH)
      const names = batch.map(r => r.raw_name)

      try {
        const res = await fetch('/api/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ brands: names }),
        })
        const data = await res.json()
        if (data.results) {
          data.results.forEach((r: { category: BrandCategory; confidence: string; reason: string }, idx: number) => {
            results[i + idx].category = r.category
            results[i + idx].ai_confidence = r.confidence as 'high' | 'medium' | 'low'
            results[i + idx].ai_reason = r.reason
          })
        }
      } catch {
        batch.forEach((_, idx) => {
          results[i + idx].category = '기타'
          results[i + idx].ai_confidence = 'low'
          results[i + idx].ai_reason = 'API 오류'
        })
      }
    }

    setRows([...results])
    setLoading(false)
    const lowCount = results.filter(r => r.ai_confidence === 'low').length
    showToast(`✅ 분류 완료 — 전체 ${results.length}개 · 수동 확인 필요 ${lowCount}개`)
  }

  function updateCategory(rowIndex: number, category: BrandCategory) {
    setRows(prev => prev.map(r =>
      r.row_index === rowIndex ? { ...r, category, is_manually_edited: true } : r
    ))
  }

  async function saveToGAS() {
    showToast('✅ 저장 완료 (GAS 연동 후 실제 저장됩니다)')
  }

  const lowRows = rows.filter(r => r.ai_confidence === 'low')

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 'bold', color: 'var(--pink-d)', marginBottom: 6 }}>
          📥 CSV Import — AI 카테고리 분류
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-m)' }}>
          구글 시트에서 내보낸 CSV (지점명, 층, 브랜드명)를 업로드하면 Claude API가 자동으로 9개 카테고리로 분류합니다
        </p>
      </div>

      {/* Upload zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => {
          e.preventDefault()
          setDragOver(false)
          const file = e.dataTransfer.files[0]
          if (file) processFile(file)
        }}
        onClick={() => fileRef.current?.click()}
        style={{
          border: `2.5px dashed ${dragOver ? 'var(--pink)' : 'var(--bg3)'}`,
          borderRadius: 'var(--radius)',
          background: dragOver ? 'var(--pink-xl)' : 'white',
          padding: '40px 20px',
          textAlign: 'center',
          cursor: 'pointer',
          marginBottom: 20,
          transition: 'all 0.2s',
        }}
      >
        <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
        <div style={{ fontWeight: 'bold', marginBottom: 4 }}>CSV 파일을 여기에 드래그하거나 클릭</div>
        <div style={{ fontSize: 12, color: 'var(--text-m)' }}>컬럼: 지점명, 층, 브랜드명</div>
        <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={e => e.target.files?.[0] && processFile(e.target.files[0])} />
      </div>

      {/* CSV 형식 예시 */}
      <div className="card" style={{ padding: '14px 18px', marginBottom: 20, background: 'var(--bg)' }}>
        <div style={{ fontSize: 12, color: 'var(--text-m)', marginBottom: 6 }}>CSV 형식 예시</div>
        <code style={{ fontSize: 12, display: 'block' }}>
          지점명,층,브랜드명<br />
          NC 강서점,3,젝시믹스<br />
          NC 강서점,2,키플링(KIPLING)
        </code>
      </div>

      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 0', color: 'var(--text-m)' }}>
          <div className="spinner" />Claude API가 브랜드를 분류하는 중... ({rows.length}개)
        </div>
      )}

      {rows.length > 0 && !loading && (
        <div>
          {/* Summary */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="badge-low">{rows.filter(r => r.ai_confidence === 'high').length} 높음</span>
              <span className="badge-medium">{rows.filter(r => r.ai_confidence === 'medium').length} 보통</span>
              <span className="badge-high">{lowRows.length} 수동확인</span>
            </div>
            <button className="btn-primary" onClick={saveToGAS}>💾 구글 시트에 저장</button>
          </div>

          {lowRows.length > 0 && (
            <div style={{ background: 'var(--yellow-l)', border: '2px solid var(--yellow)', borderRadius: 12, padding: '10px 14px', marginBottom: 12, fontSize: 13 }}>
              ⚠️ 신뢰도가 낮은 항목 {lowRows.length}개가 핑크색으로 표시됩니다. 카테고리를 직접 수정해주세요.
            </div>
          )}

          <div className="card" style={{ overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--bg)', borderBottom: '2px solid var(--bg3)' }}>
                  {['#', '지점', '층', '브랜드명', '카테고리', '신뢰도', '분류 근거'].map(h => (
                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 'bold', color: 'var(--text-m)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr
                    key={row.row_index}
                    style={{
                      background: row.ai_confidence === 'low' ? 'var(--pink-l)' : 'white',
                      borderBottom: '1px solid var(--bg2)',
                    }}
                  >
                    <td style={{ padding: '8px 12px', color: 'var(--text-m)' }}>{row.row_index + 1}</td>
                    <td style={{ padding: '8px 12px' }}>{row.store_id}</td>
                    <td style={{ padding: '8px 12px' }}>{row.floor}F</td>
                    <td style={{ padding: '8px 12px', fontWeight: 'bold' }}>{row.raw_name}</td>
                    <td style={{ padding: '8px 12px' }}>
                      <select
                        value={row.category ?? ''}
                        onChange={e => updateCategory(row.row_index, e.target.value as BrandCategory)}
                        style={{
                          border: row.is_manually_edited ? '2px solid var(--sky-d)' : '1px solid var(--bg3)',
                          borderRadius: 8,
                          padding: '2px 6px',
                          fontFamily: 'Jua, sans-serif',
                          fontSize: 12,
                          background: 'white',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="">선택</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '8px 12px' }}>
                      <span className={row.ai_confidence === 'high' ? 'badge-low' : row.ai_confidence === 'medium' ? 'badge-medium' : 'badge-high'}>
                        {row.ai_confidence === 'high' ? '높음' : row.ai_confidence === 'medium' ? '보통' : '낮음'}
                      </span>
                    </td>
                    <td style={{ padding: '8px 12px', fontSize: 11, color: 'var(--text-m)' }}>{row.ai_reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {toast && (
        <div
          className="toast"
          style={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--text)',
            color: 'white',
            padding: '10px 24px',
            borderRadius: 'var(--radius-sm)',
            fontSize: 14,
            zIndex: 999,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  )
}
