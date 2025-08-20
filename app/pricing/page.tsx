'use client'

import { useState } from 'react'

export default function Pricing() {
  const [loading, setLoading] = useState(false)

  async function subscribe() {
    setLoading(true)
    const res = await fetch('/api/stripe/checkout', { method: 'POST' })
    const { url, error } = await res.json()
    setLoading(false)
    if (error) alert(error)
    else if (url) location.href = url
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Go Pro</h1>
      <ul className="list-disc pl-5 text-gray-700">
        <li>Unlimited puzzle generations</li>
        <li>Archive access & streak freeze</li>
        <li>Priority hint credits</li>
      </ul>
      <button disabled={loading} onClick={subscribe} className="bg-black text-white px-4 py-2 rounded">
        {loading ? 'Redirecting…' : 'Subscribe $3/mo'}
      </button>
      <p className="text-sm text-gray-500">Uses Stripe test mode by default.</p>
    </div>
  )
}
