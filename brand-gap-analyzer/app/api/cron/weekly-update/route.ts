import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const gasUrl = process.env.GAS_URL
  if (!gasUrl) return NextResponse.json({ error: 'GAS_URL 미설정' }, { status: 503 })

  const url = new URL(gasUrl)
  url.searchParams.set('action', 'weeklyUpdate')

  const res = await fetch(url.toString())
  const data = await res.json()

  return NextResponse.json({ success: true, result: data })
}
