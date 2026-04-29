const GAS_URL = process.env.NEXT_PUBLIC_GAS_URL || ''

async function gasRequest<T>(action: string, params: Record<string, unknown> = {}): Promise<T> {
  if (!GAS_URL) throw new Error('GAS_URL이 설정되지 않았습니다')
  const url = new URL(GAS_URL)
  url.searchParams.set('action', action)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)))
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`GAS 요청 실패: ${res.status}`)
  return res.json()
}

export async function getStoreList() {
  return gasRequest<{ stores: import('./types').Store[] }>('getStoreList')
}

export async function getPopulation(storeId: string) {
  return gasRequest<import('./types').PopulationData>('getPopulation', { storeId })
}

export async function getMarketData(storeId: string, radius: '500m' | '1km' = '1km') {
  return gasRequest<import('./types').MarketData>('getMarketData', { storeId, radius })
}

export async function getGapScore(storeId: string) {
  return gasRequest<{ gap_scores: import('./types').GapScore[] }>('getGapScore', { storeId })
}

export async function getInsight(storeId: string) {
  return gasRequest<import('./types').InsightData>('getInsight', { storeId })
}

export async function importBrands(csvData: string) {
  const res = await fetch(GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'importBrands', csvData }),
  })
  if (!res.ok) throw new Error(`Import 실패: ${res.status}`)
  return res.json()
}
