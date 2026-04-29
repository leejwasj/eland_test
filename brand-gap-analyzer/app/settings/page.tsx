'use client'

import { useState } from 'react'

export default function SettingsPage() {
  const [gasUrl, setGasUrl] = useState(process.env.NEXT_PUBLIC_GAS_URL ?? '')
  const [saved, setSaved] = useState(false)

  function save() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 'bold', color: 'var(--pink-d)', marginBottom: 6 }}>⚙️ 설정</h1>
      <p style={{ fontSize: 13, color: 'var(--text-m)', marginBottom: 24 }}>GAS 연동 및 분석 파라미터 설정</p>

      {/* GAS 연동 */}
      <div className="card" style={{ padding: '20px', marginBottom: 16 }}>
        <div style={{ fontWeight: 'bold', fontSize: 15, marginBottom: 14 }}>🔗 Google Apps Script 연동</div>
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 13, color: 'var(--text-m)', display: 'block', marginBottom: 6 }}>GAS 배포 URL</label>
          <input
            type="text"
            value={gasUrl}
            onChange={e => setGasUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '2px solid var(--bg3)',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'Nanum Gothic Coding, monospace',
              fontSize: 12,
              color: 'var(--text)',
            }}
          />
          <div style={{ fontSize: 11, color: 'var(--text-m)', marginTop: 4 }}>
            NEXT_PUBLIC_GAS_URL 환경변수에 설정하거나 여기에 직접 입력
          </div>
        </div>
      </div>

      {/* TTL 설정 */}
      <div className="card" style={{ padding: '20px', marginBottom: 16 }}>
        <div style={{ fontWeight: 'bold', fontSize: 15, marginBottom: 14 }}>⏱️ 캐시 TTL 설정</div>
        {[
          { label: '소진공 상권 API', key: 'market', default: 7, unit: '일' },
          { label: '행안부/법무부 인구 API', key: 'population', default: 30, unit: '일' },
          { label: 'Claude 인사이트', key: 'insight', default: 7, unit: '일' },
        ].map(item => (
          <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 13 }}>{item.label}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="number"
                defaultValue={item.default}
                min={1} max={90}
                style={{ width: 60, padding: '4px 8px', border: '2px solid var(--bg3)', borderRadius: 8, fontFamily: 'Jua', fontSize: 13, textAlign: 'center' }}
              />
              <span style={{ fontSize: 13, color: 'var(--text-m)' }}>{item.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Gap 가중치 */}
      <div className="card" style={{ padding: '20px', marginBottom: 20 }}>
        <div style={{ fontWeight: 'bold', fontSize: 15, marginBottom: 14 }}>⚖️ Gap 스코어 가중치</div>
        <div style={{ fontSize: 12, color: 'var(--text-m)', marginBottom: 12 }}>
          Gap Score = 수요지수 × W1 − 공급지수 × W2
        </div>
        {[
          { label: '수요지수 가중치 (W1)', default: 0.7 },
          { label: '공급지수 가중치 (W2)', default: 0.3 },
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 13 }}>{item.label}</span>
            <input
              type="number"
              defaultValue={item.default}
              step={0.1} min={0} max={1}
              style={{ width: 70, padding: '4px 8px', border: '2px solid var(--bg3)', borderRadius: 8, fontFamily: 'Jua', fontSize: 13, textAlign: 'center' }}
            />
          </div>
        ))}
      </div>

      {/* API 현황 */}
      <div className="card" style={{ padding: '20px', marginBottom: 20 }}>
        <div style={{ fontWeight: 'bold', fontSize: 15, marginBottom: 14 }}>📡 API 발급 현황</div>
        {[
          { name: '소진공 상권정보 API', status: '발급 완료', limit: '일 1,000건', color: 'var(--green-d)' },
          { name: '행안부 주민등록인구통계 API', status: '발급 완료', limit: '무료', color: 'var(--green-d)' },
          { name: '법무부 출입국 외국인통계 API', status: '발급 완료', limit: '무료', color: 'var(--green-d)' },
          { name: 'Claude API (Anthropic)', status: '사용 중', limit: 'Sonnet', color: 'var(--sky-d)' },
        ].map((api, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < 3 ? '1px solid var(--bg2)' : 'none' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: api.color, flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: 13 }}>{api.name}</span>
            <span style={{ fontSize: 12, color: api.color, fontWeight: 'bold' }}>{api.status}</span>
            <span style={{ fontSize: 11, color: 'var(--text-m)' }}>{api.limit}</span>
          </div>
        ))}
      </div>

      <button className="btn-primary" onClick={save}>
        {saved ? '✅ 저장됨' : '💾 설정 저장'}
      </button>
    </div>
  )
}
