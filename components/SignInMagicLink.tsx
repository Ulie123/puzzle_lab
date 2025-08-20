'use client'
import { useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase'

export default function SignInMagicLink() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function sendLink() {
    const supabase = supabaseBrowser()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/` }
    })
    if (!error) { setSent(true); setError(null) }
    else setError(error.message)
  }

  return (
    <div className="space-y-2 max-w-sm">
      <input className="border px-3 py-2 rounded w-full"
             placeholder="you@example.com"
             value={email} onChange={e => setEmail(e.target.value)} />
      <button onClick={sendLink} className="bg-black text-white px-4 py-2 rounded w-full">
        Send magic link
      </button>
      {sent && <p>Check your email for a login link.</p>}
      {error && <p className="text-red-600">{error}</p>}
    </div>
  )
}
