import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { ToastProvider } from './components/Toast'

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'rhaditya.me | Full-Stack Web Developer',
  description: 'Portofolio pribadi MUHAMMAD RHADITYA KURNIAWAN - Full-Stack Web Developer specializing in Next.js, Node.js, PostgreSQL, dan Tailwind CSS',
  keywords: ['Full-Stack Developer', 'Next.js', 'Node.js', 'React', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
  authors: [{ name: 'MUHAMMAD RHADITYA KURNIAWAN' }],
  openGraph: {
    title: 'rhaditya.me | Full-Stack Web Developer',
    description: 'Portofolio pribadi MUHAMMAD RHADITYA KURNIAWAN',
    type: 'website',
    locale: 'id_ID',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#09090b' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} dark`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-background font-sans antialiased">
        {/* Decorative only: mask in .grid-bg must never sit on <body>, it would fade all content */}
        <div aria-hidden="true" className="grid-bg pointer-events-none fixed inset-0 -z-10" />
        <ToastProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  )
}