import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Alex Raga Studio',
  description: 'Portfolio de fotografía y servicios creativos.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-white text-neutral-900">
        <header className="border-b border-neutral-200">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
            <Link href="/" className="text-lg font-semibold">
              Alex Raga Studio
            </Link>

            <div className="flex gap-6 text-sm">
              <Link href="/galeria">Portfolio</Link>
              <Link href="/portfolio">Portfolio</Link>
              <Link href="/servicios">Servicios</Link>
              <Link href="/contacto">Contacto</Link>
            </div>
          </nav>
        </header>

        <main>{children}</main>
      </body>
    </html>
  )
}
