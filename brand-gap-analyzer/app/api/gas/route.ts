import { NextRequest, NextResponse } from 'next/server'

const GAS_URL = process.env.GAS_URL

export async function GET(req: NextRequest) {
  if (!GAS_URL) return NextResponse.json({ error: 'GAS_URL이 설정되지 않았습니다' }, { status: 503 })

  const { searchParams } = new URL(req.url)
  const action = searchParams.get('action')
  if (!action) return NextResponse.json({ error: 'action 파라미터 필요' }, { status: 400 })

  const url = new URL(GAS_URL)
  searchParams.forEach((v, k) => url.searchParams.set(k, v))

  const res = await fetch(url.toString())
  const data = await res.json()
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  if (!GAS_URL) return NextResponse.json({ error: 'GAS_URL이 설정되지 않았습니다' }, { status: 503 })

  const body = await req.json()
  const res = await fetch(GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return NextResponse.json(data)
}
