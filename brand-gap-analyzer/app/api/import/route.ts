import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const CATEGORIES = ['여성패션', '남성패션', '스포츠', '아동', '잡화', '뷰티', '리빙', '식음료', '기타']

const CATEGORY_DEFS = `
- 여성패션: 여성의류, SPA 여성라인, 여성 캐주얼/커리어/이너웨어
- 남성패션: 남성의류, SPA 남성라인, 남성 캐주얼/수트
- 스포츠: 스포츠의류, 아웃도어, 골프웨어, 운동화, 헬스케어
- 아동: 아동복, 유아용품, 완구, 키즈 캐릭터
- 잡화: 가방, 지갑, 벨트, 모자, 신발(비스포츠), 액세서리, 주얼리
- 뷰티: 화장품, 향수, 스킨케어, 헤어케어, 미용기기
- 리빙: 인테리어, 가구, 주방용품, 생활용품, 침구
- 식음료: 레스토랑, 카페, 베이커리, 식품매장
- 기타: 위 카테고리에 해당하지 않는 브랜드
`

export async function POST(req: NextRequest) {
  const { brands } = await req.json()

  if (!Array.isArray(brands) || brands.length === 0) {
    return NextResponse.json({ error: '브랜드 목록이 필요합니다' }, { status: 400 })
  }

  const brandList = brands.map((b: string, i: number) => `${i + 1}. ${b}`).join('\n')

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `당신은 이랜드리테일 MD 전문가입니다. 아래 브랜드 목록을 9개 카테고리 중 하나로 분류하고 JSON 배열로만 응답하세요.

카테고리 정의:
${CATEGORY_DEFS}

브랜드 목록:
${brandList}

응답 형식 (JSON 배열만, 다른 텍스트 없이):
[
  {"index": 1, "category": "카테고리명", "confidence": "high|medium|low", "reason": "분류 근거 한줄"},
  ...
]

신뢰도 기준:
- high: 명확히 카테고리 식별 가능
- medium: 복수 카테고리 가능성, 주요 카테고리로 분류
- low: 브랜드명으로 판단 불가, 추가 확인 필요`,
      },
    ],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    return NextResponse.json({ error: '응답 파싱 실패' }, { status: 500 })
  }

  const jsonMatch = content.text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) {
    return NextResponse.json({ error: 'JSON 파싱 실패' }, { status: 500 })
  }

  const parsed = JSON.parse(jsonMatch[0])
  const results = parsed.map((item: { category: string; confidence: string; reason: string }) => ({
    category: CATEGORIES.includes(item.category) ? item.category : '기타',
    confidence: item.confidence,
    reason: item.reason,
  }))

  return NextResponse.json({ results })
}
