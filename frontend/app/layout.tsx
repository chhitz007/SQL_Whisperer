// app/layout.tsx
import './globals.css';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'SQL Whisperer',
  description: 'Natural Language Database Explorer — Access your database using plain English queries powered by AI',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gradient-to-tr from-blue-900 via-indigo-900 to-purple-900 text-white`}>
        
        {/* Global Header */}
        <header className="w-full shadow-lg bg-white/10 backdrop-blur-lg sticky top-0 z-50 border-b border-gray-700">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-3xl font-extrabold text-yellow-400 tracking-tight">
              SQL <span className="text-white">Whisperer</span>
            </h1>
            <nav className="space-x-6 text-gray-200 font-medium">
              <a href="/" className="hover:text-yellow-400 transition-colors">Home</a>
              <a href="/docs" className="hover:text-yellow-400 transition-colors">Docs</a>
            </nav>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-h-screen max-w-7xl mx-auto px-6 py-8">
          {children}
        </main>

        {/* Global Footer */}
        <footer className="w-full bg-gray-900/80 text-gray-300 border-t border-gray-700 mt-16 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center text-sm">
            <p>© {new Date().getFullYear()} SQL Whisperer. All rights reserved.</p>
            <p className="mt-2 md:mt-0">Developed by Chhitiz Upadhyay</p>
            <div className="flex space-x-4 mt-2 md:mt-0">
              <a href="#" className="hover:text-yellow-400 transition-colors">Privacy</a>
              <a href="#" className="hover:text-yellow-400 transition-colors">Terms</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}


















