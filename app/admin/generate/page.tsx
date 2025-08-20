'use client'
import { useState } from 'react'

export default function AdminGenerate() {
  const [kind, setKind] = useState('riddle')
  const [difficulty, setDifficulty] = useState('easy')
  const [result, setResult] = useState<any>(null)

  async function gen() {
    const res = await fetch('/api/generate', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ kind, difficulty })
    })
    const data = await res.json()
    setResult(data)
  }

  return (
    <div className="p-6 space-y-4 border rounded-2xl max-w-3xl">
      <div className="flex gap-2">
        <select value={kind} onChange={e=>setKind(e.target.value)} className="border px-3 py-2 rounded">
          <option>riddle</option><option>wordplay</option><option>logic</option>
        </select>
        <select value={difficulty} onChange={e=>setDifficulty(e.target.value)} className="border px-3 py-2 rounded">
          <option>easy</option><option>medium</option><option>hard</option>
        </select>
        <button onClick={gen} className="bg-black text-white px-4 py-2 rounded">Generate</button>
      </div>
      {result && <pre className="bg-gray-100 p-3 rounded text-sm overflow-auto">
        {JSON.stringify(result, null, 2)}
      </pre>}
    </div>
  )
}
