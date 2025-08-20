'use client'

import { useEffect, useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase'

type Row = {
  puzzle_id: string
  solves: number
  median_ms: number | null
}

export default function LeaderboardPage() {
  const [rows, setRows] = useState<Row[]>([])

  useEffect(() => {
    const supabase = supabaseBrowser()
    supabase.from('leaderboard').select('*').then(({ data, error }) => {
      if (!error && data) setRows(data as Row[])
    })
  }, [])

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Leaderboard (aggregates)</h1>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-50">
            <th className="text-left p-2 border">Puzzle</th>
            <th className="text-left p-2 border">Solves</th>
            <th className="text-left p-2 border">Median time (ms)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.puzzle_id}>
              <td className="p-2 border font-mono text-xs">{r.puzzle_id}</td>
              <td className="p-2 border">{r.solves}</td>
              <td className="p-2 border">{r.median_ms ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
