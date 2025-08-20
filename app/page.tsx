'use client'

import { useEffect, useState } from 'react'
import PuzzleCard, { Puzzle } from '@/components/PuzzleCard'

export default function Home() {
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [loading, setLoading] = useState(false)
  const [puzzleKey, setPuzzleKey] = useState(0)

  async function fetchPuzzle() {
    setLoading(true)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      setPuzzle({ title: data.title, text: data.text, hints: data.hints, answers: data.answers })
      setPuzzleKey(k => k + 1)
    } catch (e:any) {
      alert(e.message || 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPuzzle() }, [])

  return (
    <div className="space-y-8">
      <header className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Your fresh <span className="bg-gradient-to-r from-indigo-500 to-pink-500 bg-clip-text text-transparent">
            AI-generated puzzle
          </span>
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          Riddles, wordplay, and logic brain-teasers — new every click.
        </p>
      </header>

      {loading && <p>Generating…</p>}
      {puzzle && <PuzzleCard key={puzzleKey} puzzle={puzzle} />}

      <div>
        <button onClick={fetchPuzzle} className="btn">
          New puzzle
        </button>
      </div>
    </div>
  )
}
