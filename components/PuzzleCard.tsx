'use client'

import { useState, useEffect, useRef } from 'react'
import { supabaseBrowser } from '@/lib/supabase'
import { isCorrect } from '@/lib/answer-check'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'

export type Puzzle = {
  id?: string
  title: string
  text: string
  hints: string[]
  answers: string[]
}

export default function PuzzleCard({ puzzle }: { puzzle: Puzzle }) {
  const [showHint, setShowHint] = useState(0)
  const [reveal, setReveal] = useState(false)
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<null | boolean>(null)
  const [saving, setSaving] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  // Reset on new puzzle
  useEffect(() => {
    setShowHint(0); setReveal(false); setAnswer(''); setResult(null)
  }, [puzzle.title, puzzle.text])

  function burst() {
    const rect = cardRef.current?.getBoundingClientRect()
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { x: 0.5, y: rect ? (rect.top + rect.height * 0.2) / window.innerHeight : 0.2 }
    })
  }

  async function submit() {
    const correct = isCorrect(answer, puzzle.answers)
    setResult(correct)
    if (correct) burst()

    // Save attempt if logged in
    setSaving(true)
    try {
      const supabase = supabaseBrowser()
      const { data: userData } = await supabase.auth.getUser()
      const user = userData.user
      if (user && puzzle.id) {
        const { error } = await supabase.from('attempts').insert({
          user_id: user.id,
          puzzle_id: puzzle.id,
          status: correct ? 'correct' : 'incorrect',
          time_ms: 0
        })
        if (error) console.error(error.message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div
      ref={cardRef}
      className="max-w-xl glass rounded-2xl p-6 space-y-4"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35 }}
    >
      <h2 className="text-xl font-semibold">{puzzle.title}</h2>
      <p className="text-gray-800/90 dark:text-gray-200/90">{puzzle.text}</p>

      <AnimatePresence>
        {showHint > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex flex-wrap gap-2"
          >
            {puzzle.hints.slice(0, showHint).map((h, i) => (
              <li key={i} className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-900 dark:bg-yellow-500/20 dark:text-yellow-200 text-sm">
                Hint {i + 1}: {h}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {!reveal && (
        <div className="flex flex-wrap gap-2">
          <input
            className="input flex-1"
            placeholder="Your answer…"
            value={answer}
            onChange={e => setAnswer(e.target.value)}
          />
          <button onClick={submit} className="btn">
            {saving ? 'Saving…' : 'Check'}
          </button>
          <button
            onClick={() => setShowHint(h => Math.min(h + 1, puzzle.hints.length))}
            className="btn-outline"
          >
            Get hint
          </button>
          <button onClick={() => setReveal(true)} className="btn-outline">
            Reveal
          </button>
        </div>
      )}

      {result !== null && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={result ? "text-green-600" : "text-red-500"}
        >
          {result ? "✅ Correct!" : "❌ Not quite. Try another hint?"}
        </motion.div>
      )}

      <AnimatePresence>
        {reveal && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="bg-gray-50 dark:bg-white/5 border border-gray-200/70 dark:border-white/10 rounded-xl p-3"
          >
            <div className="font-medium">Accepted answers:</div>
            <div className="opacity-90">{puzzle.answers.join(', ')}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
