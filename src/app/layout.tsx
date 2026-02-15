import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'IITD BookShare — Your campus. Your books. Shared.',
  description:
    'A peer-to-peer book sharing platform exclusively for the IIT Delhi student community. Share books. Save money. Help each other.',
  keywords: ['IIT Delhi', 'books', 'sharing', 'library', 'students', 'peer-to-peer'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-navy text-cream antialiased font-body">
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#132039',
              color: '#F5F0E8',
              borderRadius: '12px',
              border: '1px solid #1B2D4A',
              fontFamily: "'DM Sans', sans-serif",
            },
            success: {
              iconTheme: { primary: '#F59E0B', secondary: '#0A1628' },
            },
          }}
        />
        {children}
      </body>
    </html>
  )
}
