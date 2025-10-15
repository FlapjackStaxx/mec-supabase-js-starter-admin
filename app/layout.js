import './globals.css' 
import AuthNav from '../components/AuthNav'

export const metadata = {
  title: 'My Easy Chores',
  description: 'Chore tracking for families',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Inter font */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 text-slate-900 antialiased">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
            <a href="/" className="text-lg font-extrabold tracking-tight">My Easy Chores</a>
            <nav className="hidden sm:flex gap-4 text-sm">
              <a href="/dashboard" className="text-slate-600 hover:text-slate-900 hover:underline">Dashboard</a>
              <a href="/settings" className="text-slate-600 hover:text-slate-900 hover:underline">Settings</a>
              <a href="/admin" className="text-slate-600 hover:text-slate-900 hover:underline">Admin</a>
            </nav>
            <AuthNav />
          </div>
        </header>

        {/* Main */}
        <main className="mx-auto max-w-6xl px-4 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t bg-white">
          <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate-500">
            © {new Date().getFullYear()} My Easy Chores
          </div>
        </footer>
      </body>
    </html>
  )
}
