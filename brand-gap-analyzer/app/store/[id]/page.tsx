'use client'

import { use, useEffect, useState } from 'react'
import { MOCK_STORES, MOCK_POPULATION } from '@/lib/mock-data'
import { PopulationData } from '@/lib/types'
import StoreSubNav from '@/components/ui/StoreSubNav'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts'

interface Props { params: Promise<{ id: string }> }

function MetricCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="card" style={{ padding: '16px 20px', textAlign: 'center' }}>
      <div style={{ fontSize: 12, color: 'var(--text-m)', marginBottom: 4 }}>{label}</div>
      <div className="num-highlight" style={{ color: color ?? 'var(--pink-d)' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-m)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

function AgeBarChart({ data }: { data: PopulationData['age_distribution'] }) {
  const chartData = [
    { age: '10대이하', value: data.under10, color: '#A8D8F0' },
    { age: '20~30대', value: data.age20_30, color: '#F4789A' },
    { age: '40~50대', value: data.age40_50, color: '#7BBF5A' },
    { age: '60대이상', value: data.over60, color: '#FFD166' },
  ]
  return (
    <div className="card" style={{ padding: '20px', marginBottom: 16 }}>
      <div style={{ fontWeight: 'bold', marginBottom: 16, fontSize: 15 }}>👥 연령대 분포</div>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={chartData} barCategoryGap="30%">
          <XAxis dataKey="age" tick={{ fontSize: 12, fontFamily: 'Jua' }} />
          <YAxis tick={{ fontSize: 11 }} unit="%" domain={[0, 50]} />
          <Tooltip formatter={(v) => [`${v}%`, '']} contentStyle={{ fontFamily: 'Jua', borderRadius: 12, border: '2px solid var(--bg3)' }} />
          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8, justifyContent: 'center' }}>
        {chartData.map(d => (
          <span key={d.age} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color, display: 'inline-block' }} />
            {d.age} <strong>{d.value}%</strong>
          </span>
        ))}
      </div>
    </div>
  )
}

function ForeignerChart({ data }: { data: PopulationData['foreigner_top5'] }) {
  const max = Math.max(...data.map(d => d.count))
  return (
    <div className="card" style={{ padding: '20px', marginBottom: 16 }}>
      <div style={{ fontWeight: 'bold', marginBottom: 14, fontSize: 15 }}>🌍 국적별 외국인 Top 5</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {data.map((d, i) => (
          <div key={i}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 13 }}>{d.nationality}</span>
              <span style={{ fontSize: 13, fontWeight: 'bold', color: 'var(--sky-d)' }}>{d.count.toLocaleString()}명</span>
            </div>
            <div className="bar-track">
              <div
                style={{
                  height: '100%',
                  width: `${(d.count / max) * 100}%`,
                  background: 'var(--sky-d)',
                  borderRadius: 20,
                  transition: 'width 0.6s ease',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function StorePeoplePage({ params }: Props) {
  const { id } = use(params)
  const store = MOCK_STORES.find(s => s.store_id === id)
  const [data, setData] = useState<PopulationData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setTimeout(() => {
      setData(MOCK_POPULATION[id] ?? null)
      setLoading(false)
    }, 800)
  }, [id])

  if (!store) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-m)' }}>지점을 찾을 수 없습니다</div>

  return (
    <div>
      <StoreSubNav storeId={id} storeName={store.name} />

      {loading ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, padding: '40px 0', color: 'var(--text-m)' }}>
            <div className="spinner" />
            행안부 API에서 인구 데이터 불러오는 중...
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
            {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 90 }} />)}
          </div>
          <div className="skeleton" style={{ height: 220, marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 200 }} />
        </div>
      ) : data ? (
        <div>
          {/* 핵심 수치 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 16 }}>
            <MetricCard label="반경 5km 거주인구" value={data.total_population.toLocaleString() + '명'} color="var(--pink-d)" />
            <MetricCard label="여성 비율" value={`${data.female_ratio}%`} sub={`남성 ${data.male_ratio}%`} color="var(--pink)" />
            <MetricCard label="외국인 비율" value={`${data.foreigner_ratio}%`} color="var(--sky-d)" />
          </div>

          {/* 성별 바 */}
          <div className="card" style={{ padding: '16px 20px', marginBottom: 16 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 10, fontSize: 15 }}>⚥ 성별 비율</div>
            <div style={{ display: 'flex', borderRadius: 20, overflow: 'hidden', height: 20 }}>
              <div style={{ width: `${data.female_ratio}%`, background: 'var(--pink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: 'white' }}>
                여 {data.female_ratio}%
              </div>
              <div style={{ flex: 1, background: 'var(--sky-d)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: 'white' }}>
                남 {data.male_ratio}%
              </div>
            </div>
          </div>

          <AgeBarChart data={data.age_distribution} />
          <ForeignerChart data={data.foreigner_top5} />

          {/* 데이터 출처 */}
          <div style={{ fontSize: 11, color: 'var(--text-m)', textAlign: 'right', marginTop: 8 }}>
            출처: 행안부 주민등록인구통계 API · 법무부 출입국 외국인통계 API
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-m)' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>📡</div>
          <div>아직 분석 데이터가 없습니다</div>
          <button className="btn-primary" style={{ marginTop: 16 }}>분석 시작하기</button>
        </div>
      )}
    </div>
  )
}
