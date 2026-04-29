export interface Store {
  store_id: string
  name: string
  brand_type: 'NC' | '뉴코아' | '2001' | '동아'
  region: '수도권' | '충청' | '호남' | '영남'
  lat: number
  lng: number
  address: string
  floor_count: number
  dong_codes: string
  last_analyzed?: string
  cache_status?: 'fresh' | 'stale' | 'none'
}

export interface StoreBrand {
  store_id: string
  brand_name: string
  category: BrandCategory
  floor: number
  ai_confidence: 'high' | 'medium' | 'low'
  ai_reason?: string
  is_manually_edited: boolean
  imported_at: string
}

export type BrandCategory =
  | '여성패션'
  | '남성패션'
  | '스포츠'
  | '아동'
  | '잡화'
  | '뷰티'
  | '리빙'
  | '식음료'
  | '기타'

export interface AgeDistribution {
  under10: number
  age20_30: number
  age40_50: number
  over60: number
}

export interface PopulationData {
  store_id: string
  total_population: number
  age_distribution: AgeDistribution
  male_ratio: number
  female_ratio: number
  foreigner_ratio: number
  foreigner_top5: { nationality: string; count: number }[]
}

export interface GapScore {
  category: BrandCategory
  demand_index: number
  supply_index: number
  gap_score: number
  grade: 'high' | 'medium' | 'low'
  store_count?: number
  sales_trend?: number
}

export interface MarketData {
  store_id: number
  radius: '500m' | '1km'
  gap_scores: GapScore[]
  nearby_brands: string[]
  floating_population?: FloatingPopulation
}

export interface FloatingPopulation {
  morning: number
  afternoon: number
  evening: number
  age_groups: { age: string; ratio: number }[]
}

export interface InsightData {
  store_id: string
  analyzed_at: string
  insight: string
  top3: {
    rank: number
    category: BrandCategory
    gap_score: number
    reason: string
    target: string
  }[]
  caution: {
    category: BrandCategory
    reason: string
  }[]
  version: number
}

export interface GapAnalysis {
  store_id: string
  analyzed_at: string
  gap_score_json: GapScore[]
  ai_insight: string
  ai_top3: InsightData['top3']
  ai_caution: InsightData['caution']
  version: number
  is_latest: boolean
}
