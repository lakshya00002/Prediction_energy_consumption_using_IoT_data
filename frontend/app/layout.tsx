import type { Metadata } from 'next'
import './globals.css'
import Sidebar from '@/components/Sidebar'

export const metadata: Metadata = {
  title: 'Energy Consumption Prediction',
  description: 'Predict energy consumption based on location and time',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const currentDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  const currentTime = new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <html lang="en">
      <body className="antialiased">
        <div className="flex">
          <Sidebar />
          <main className="flex-1 ml-64 min-h-screen">
            <div className="flex items-center gap-4 bg-slate-800 w-full p-6 justify-between">
              <h1 className="text-4xl font-bold text-white mb-2">Prediction of Energy Consumption</h1>
              <div className="text-sm text-slate-400">
                <div>{currentDate}</div>
                <div>{currentTime}</div>
              </div>
            </div>
            <div className="p-6">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}

