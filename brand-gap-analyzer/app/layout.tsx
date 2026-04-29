import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/ui/Header'

export const metadata: Metadata = {
  title: '🌸 Brand Gap Analyzer — 이랜드리테일',
  description: '이랜드리테일 43개점 상권 공백 진단 대시보드',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Header />
        <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  )
}
