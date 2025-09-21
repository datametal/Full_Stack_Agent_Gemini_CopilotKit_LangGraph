import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { LayoutProvider } from './contexts/LayoutContext'
import Wrapper from './wrapper'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Open Gemini Canvas',
  description: "Powered by Google's most advanced AI models for generating LinkedIn and X posts",
  generator: 'Next.js',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en'>
      <LayoutProvider>
        <Wrapper>
          <body className={geistSans.className}>{children}</body>
        </Wrapper>
      </LayoutProvider>
    </html>
  )
}
