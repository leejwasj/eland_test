import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const { storeId, storeName, populationSummary, gapScores, currentBrands } = await req.json()

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: `당신은 이랜드리테일 MD 전문가입니다. 지점 상권 데이터를 분석하여 입점 전략 인사이트를 제공합니다.
카테고리: 여성패션, 남성패션, 스포츠, 아동, 잡화, 뷰티, 리빙, 식음료, 기타
Gap Score 기준: 70+ 공백높음(빨강), 40~70 공백중간(노랑), 40미만 공백낮음(초록)`,
    messages: [
      {
        role: 'user',
        content: `지점: ${storeName} (ID: ${storeId})

인구 분석:
${JSON.stringify(populationSummary, null, 2)}

Gap 스코어 테이블:
${JSON.stringify(gapScores, null, 2)}

현 입점 브랜드:
${currentBrands.join(', ')}

다음 JSON 형식으로만 응답하세요:
{
  "insight": "한줄 인사이트 (지점 특성 + 공백 카테고리 + 액션 요약, 40자 이내)",
  "top3": [
    {"rank": 1, "category": "카테고리", "gap_score": 숫자, "reason": "추천 근거 한줄", "target": "타깃 고객"},
    {"rank": 2, ...},
    {"rank": 3, ...}
  ],
  "caution": [
    {"category": "카테고리", "reason": "포화/위험 이유 한줄"}
  ]
}`,
      },
    ],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    return NextResponse.json({ error: '응답 파싱 실패' }, { status: 500 })
  }

  const jsonMatch = content.text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    return NextResponse.json({ error: 'JSON 파싱 실패' }, { status: 500 })
  }

  return NextResponse.json(JSON.parse(jsonMatch[0]))
}
