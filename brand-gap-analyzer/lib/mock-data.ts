import { Store, PopulationData, GapScore, InsightData, StoreBrand } from './types'

export const MOCK_STORES: Store[] = [
  { store_id: 'NC_KANGSO', name: 'NC 강서점', brand_type: 'NC', region: '수도권', lat: 37.5601, lng: 126.8377, address: '서울 강서구 화곡로 301', floor_count: 6, dong_codes: '1150010100,1150010200', last_analyzed: '2026-04-22', cache_status: 'fresh' },
  { store_id: 'NC_BUCHEON', name: 'NC 부천점', brand_type: 'NC', region: '수도권', lat: 37.5034, lng: 126.7660, address: '경기 부천시 원미구 중동 1196', floor_count: 7, dong_codes: '4119010600,4119010700', last_analyzed: '2026-04-20', cache_status: 'fresh' },
  { store_id: 'NC_INCHEON', name: 'NC 인천점', brand_type: 'NC', region: '수도권', lat: 37.4563, lng: 126.7052, address: '인천 남동구 구월동 1098', floor_count: 6, dong_codes: '2817710700,2817710800', last_analyzed: '2026-04-15', cache_status: 'stale' },
  { store_id: 'NEWCORE_PYEONGCHON', name: '뉴코아 평촌점', brand_type: '뉴코아', region: '수도권', lat: 37.3944, lng: 126.9523, address: '경기 안양시 동안구 평촌동 908', floor_count: 8, dong_codes: '4117111500,4117111600', last_analyzed: '2026-04-18', cache_status: 'fresh' },
  { store_id: 'NEWCORE_ILSAN', name: '뉴코아 일산점', brand_type: '뉴코아', region: '수도권', lat: 37.6591, lng: 126.7698, address: '경기 고양시 일산서구 일산동 1256', floor_count: 7, dong_codes: '4128111400,4128111500', cache_status: 'none' },
  { store_id: 'NC_DAEJEON', name: 'NC 대전점', brand_type: 'NC', region: '충청', lat: 36.3214, lng: 127.4292, address: '대전 중구 은행동 145', floor_count: 6, dong_codes: '3011010200,3011010300', last_analyzed: '2026-04-10', cache_status: 'stale' },
  { store_id: 'NC_CHEONAN', name: 'NC 천안점', brand_type: 'NC', region: '충청', lat: 36.8080, lng: 127.1434, address: '충남 천안시 서북구 불당동 999', floor_count: 5, dong_codes: '4413110900,4413111000', cache_status: 'none' },
  { store_id: 'NC_GWANGJU', name: 'NC 광주점', brand_type: 'NC', region: '호남', lat: 35.1595, lng: 126.8526, address: '광주 서구 상무대로 932', floor_count: 6, dong_codes: '2917011900,2917012000', last_analyzed: '2026-04-12', cache_status: 'fresh' },
  { store_id: 'NC_JEONJU', name: 'NC 전주점', brand_type: 'NC', region: '호남', lat: 35.8242, lng: 127.1479, address: '전북 전주시 완산구 효자동3가 711', floor_count: 5, dong_codes: '5211011800,5211011900', last_analyzed: '2026-04-08', cache_status: 'stale' },
  { store_id: 'NC_BUSAN', name: 'NC 부산점', brand_type: 'NC', region: '영남', lat: 35.1796, lng: 129.0756, address: '부산 부산진구 부전동 503', floor_count: 8, dong_codes: '2614010100,2614010200', last_analyzed: '2026-04-22', cache_status: 'fresh' },
  { store_id: 'NC_DAEGU', name: 'NC 대구점', brand_type: 'NC', region: '영남', lat: 35.8714, lng: 128.6014, address: '대구 중구 동성로 2가 11', floor_count: 7, dong_codes: '2711010200,2711010300', last_analyzed: '2026-04-19', cache_status: 'fresh' },
  { store_id: '2001_SUWON', name: '2001아울렛 수원점', brand_type: '2001', region: '수도권', lat: 37.2636, lng: 127.0286, address: '경기 수원시 팔달구 인계동 1119', floor_count: 5, dong_codes: '4117311900,4117312000', cache_status: 'none' },
]

export const MOCK_POPULATION: Record<string, PopulationData> = {
  NC_KANGSO: {
    store_id: 'NC_KANGSO',
    total_population: 187432,
    age_distribution: { under10: 12, age20_30: 31, age40_50: 28, over60: 29 },
    male_ratio: 47.8,
    female_ratio: 52.2,
    foreigner_ratio: 4.2,
    foreigner_top5: [
      { nationality: '중국', count: 4823 },
      { nationality: '베트남', count: 1204 },
      { nationality: '미국', count: 892 },
      { nationality: '일본', count: 534 },
      { nationality: '필리핀', count: 423 },
    ],
  },
  NC_BUCHEON: {
    store_id: 'NC_BUCHEON',
    total_population: 203891,
    age_distribution: { under10: 10, age20_30: 35, age40_50: 30, over60: 25 },
    male_ratio: 49.1,
    female_ratio: 50.9,
    foreigner_ratio: 6.8,
    foreigner_top5: [
      { nationality: '중국', count: 7203 },
      { nationality: '베트남', count: 3012 },
      { nationality: '우즈베키스탄', count: 1823 },
      { nationality: '미국', count: 923 },
      { nationality: '필리핀', count: 812 },
    ],
  },
  NC_BUSAN: {
    store_id: 'NC_BUSAN',
    total_population: 156723,
    age_distribution: { under10: 8, age20_30: 28, age40_50: 32, over60: 32 },
    male_ratio: 48.5,
    female_ratio: 51.5,
    foreigner_ratio: 2.1,
    foreigner_top5: [
      { nationality: '중국', count: 1823 },
      { nationality: '일본', count: 923 },
      { nationality: '베트남', count: 712 },
      { nationality: '미국', count: 534 },
      { nationality: '러시아', count: 312 },
    ],
  },
}

export const MOCK_GAP_SCORES: Record<string, GapScore[]> = {
  NC_KANGSO: [
    { category: '스포츠', demand_index: 82, supply_index: 24, gap_score: 64.9, grade: 'high' },
    { category: '여성패션', demand_index: 78, supply_index: 45, gap_score: 54.6 - 13.5, grade: 'high' },
    { category: '뷰티', demand_index: 71, supply_index: 38, gap_score: 49.7 - 11.4, grade: 'medium' },
    { category: '아동', demand_index: 65, supply_index: 42, gap_score: 45.5 - 12.6, grade: 'medium' },
    { category: '잡화', demand_index: 60, supply_index: 55, gap_score: 42 - 16.5, grade: 'medium' },
    { category: '남성패션', demand_index: 55, supply_index: 60, gap_score: 38.5 - 18, grade: 'low' },
    { category: '리빙', demand_index: 48, supply_index: 52, gap_score: 33.6 - 15.6, grade: 'low' },
    { category: '식음료', demand_index: 72, supply_index: 80, gap_score: 50.4 - 24, grade: 'low' },
    { category: '기타', demand_index: 30, supply_index: 45, gap_score: 21 - 13.5, grade: 'low' },
  ],
  NC_BUCHEON: [
    { category: '여성패션', demand_index: 88, supply_index: 30, gap_score: 79.6, grade: 'high' },
    { category: '스포츠', demand_index: 75, supply_index: 28, gap_score: 60.9, grade: 'high' },
    { category: '뷰티', demand_index: 80, supply_index: 42, gap_score: 68, grade: 'high' },
    { category: '아동', demand_index: 70, supply_index: 50, gap_score: 55, grade: 'medium' },
    { category: '잡화', demand_index: 65, supply_index: 58, gap_score: 45.5 - 17.4, grade: 'medium' },
    { category: '남성패션', demand_index: 60, supply_index: 62, gap_score: 42 - 18.6, grade: 'low' },
    { category: '리빙', demand_index: 52, supply_index: 48, gap_score: 36.4 - 14.4, grade: 'low' },
    { category: '식음료', demand_index: 68, supply_index: 75, gap_score: 47.6 - 22.5, grade: 'low' },
    { category: '기타', demand_index: 35, supply_index: 40, gap_score: 24.5 - 12, grade: 'low' },
  ],
}

export const MOCK_INSIGHT: Record<string, InsightData> = {
  NC_KANGSO: {
    store_id: 'NC_KANGSO',
    analyzed_at: '2026-04-22',
    insight: '30대 여성 거주 비율 38%, 스포츠·여성패션 Gap 최상위 — 젝시믹스·뉴발란스 입점 최적 시기',
    top3: [
      { rank: 1, category: '스포츠', gap_score: 64.9, reason: '30대 여성 유동인구 집중, 헬스케어 소비 성향 강함', target: '20~30대 여성' },
      { rank: 2, category: '여성패션', gap_score: 41.1, reason: '경쟁 SPA브랜드 반경 1km 내 부재, 수요 높음', target: '20~40대 여성' },
      { rank: 3, category: '뷰티', gap_score: 38.3, reason: '외국인 비율 4.2% — 글로벌 뷰티 브랜드 수요 증가 중', target: '20~30대 전체' },
    ],
    caution: [
      { category: '식음료', reason: '반경 500m 내 점포 포화 (공급지수 80), 신규 진입 시 경쟁 심화 우려' },
      { category: '남성패션', reason: '수요지수 55 대비 공급지수 60 초과, 현재 수준 유지 권장' },
    ],
    version: 3,
  },
}

export const MOCK_BRANDS: StoreBrand[] = [
  { store_id: 'NC_KANGSO', brand_name: '젝시믹스', category: '스포츠', floor: 3, ai_confidence: 'high', ai_reason: '국내 여성 스포츠웨어 브랜드', is_manually_edited: false, imported_at: '2026-04-01' },
  { store_id: 'NC_KANGSO', brand_name: '키플링(KIPLING)', category: '잡화', floor: 2, ai_confidence: 'high', ai_reason: '벨기에 가방 브랜드', is_manually_edited: false, imported_at: '2026-04-01' },
  { store_id: 'NC_KANGSO', brand_name: '온앤온', category: '여성패션', floor: 2, ai_confidence: 'high', ai_reason: '국내 여성 캐주얼 브랜드', is_manually_edited: false, imported_at: '2026-04-01' },
  { store_id: 'NC_KANGSO', brand_name: '헬로키티', category: '아동', floor: 4, ai_confidence: 'medium', ai_reason: '캐릭터 상품 — 아동 또는 기타 혼재', is_manually_edited: false, imported_at: '2026-04-01' },
]
