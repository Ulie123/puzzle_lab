'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { supabaseBrowser } from '@/lib/supabase'

export default function NavBar() {
  const [email, setEmail] = useState<string | null>(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const supabase = supabaseBrowser()
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null))

    const pref = localStorage.getItem('theme') || 'light'
    if (pref === 'dark') {
      document.documentElement.classList.add('dark')
      setDark(true)
    }
  }, [])

  function toggleTheme() {
    const root = document.documentElement
    const nowDark = !dark
    setDark(nowDark)
    root.classList.toggle('dark', nowDark)
    localStorage.setItem('theme', nowDark ? 'dark' : 'light')
  }

  const signOut = async () => {
    const supabase = supabaseBrowser()
    await supabase.auth.signOut()
    location.reload()
  }

  return (
    <nav className="sticky top-0 z-40">
      <div className="glass">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="/" className="no-underline font-semibold text-lg">🧩 Puzzle Lab</Link>
            <Link href="/leaderboard">Leaderboard</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/admin/generate">Admin</Link>
          </div>
          <div className="flex items-center gap-2">
            <button
              aria-label="Toggle theme"
              onClick={toggleTheme}
              className="btn-outline p-2 rounded-full"
              title={dark ? 'Switch to light' : 'Switch to dark'}
            >
              {dark ? <Sun size={18}/> : <Moon size={18}/>}
            </button>

            {email ? (
              <>
                <span className="text-sm text-gray-600 dark:text-gray-300">{email}</span>
                <button onClick={signOut} className="btn-outline">Sign out</button>
              </>
            ) : (
              <Link href="/signin" className="btn-outline">Sign in</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
