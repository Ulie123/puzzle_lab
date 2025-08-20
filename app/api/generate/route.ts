import OpenAI from "openai"
import { NextResponse } from "next/server"
import { z } from "zod"

const PuzzleZ = z.object({
  kind: z.enum(["riddle", "wordplay", "logic"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  title: z.string(),
  text: z.string(),
  hints: z.array(z.string()).min(2).max(3),
  answers: z.array(z.string()).min(1),
})

// some mock puzzles to use offline / when quota is hit
const MOCKS = [
  {
    kind: "riddle",
    difficulty: "easy",
    title: "Day Follower",
    text: "I follow you by day but vanish at night. What am I?",
    hints: ["I need light to exist", "I copy your outline"],
    answers: ["shadow", "a shadow"],
  },
  {
    kind: "wordplay",
    difficulty: "easy",
    title: "Forward & Back",
    text: "What five-letter word becomes shorter when you add two letters?",
    hints: ["Think of the word meaning 'less long'", "Add 'er' at the end"],
    answers: ["short", "the word short"],
  },
  {
    kind: "logic",
    difficulty: "easy",
    title: "The Light Switch",
    text: "You have three switches downstairs and one bulb upstairs. You can go upstairs only once. How do you find which switch controls the bulb?",
    hints: ["Heat can help you", "Leave one on, one off, one turned on then off"],
    answers: ["turn one on, wait, turn it off, another on; check bulb heat/light", "heat method"],
  },
]

function pickMock() {
  return MOCKS[Math.floor(Math.random() * MOCKS.length)]
}

export async function POST(req: Request) {
  // if mock mode is on, short-circuit
  if (process.env.MOCK_PUZZLES === "1") {
    return NextResponse.json(pickMock())
  }

  // otherwise try OpenAI, but fall back to mock if 429
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })

  const system = `You are a puzzle composer that ALWAYS outputs strict JSON with no extra text, no markdown.
Fields: kind ("riddle"|"wordplay"|"logic"), difficulty ("easy"|"medium"|"hard"),
title (string), text (string), hints (2-3 strings), answers (1+ short strings).
Never output anything except a JSON object.`
  const user = `Create a brand-new easy riddle.
Constraints:
- <= 120 words
- 2–3 concise hints that progressively reveal
- answers: synonyms/short variants
- suitable for age 10+; no offensive content`

  try {
    const r = await openai.responses.create({
      model: "gpt-4o-mini",
      input: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      text: { format: { type: "json_object" } },
      temperature: 0.7,
      max_output_tokens: 400,
    })

    const text =
      (r as any).output_text ??
      (r as any).output?.[0]?.content?.[0]?.text ??
      ""

    if (!text) {
      return NextResponse.json({ error: "No content from model" }, { status: 500 })
    }

    let data: unknown
    try {
      data = JSON.parse(text)
    } catch {
      return NextResponse.json({ error: "Model did not return valid JSON" }, { status: 502 })
    }

    const parsed = PuzzleZ.safeParse(data)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid puzzle shape", issues: parsed.error.flatten() },
        { status: 422 }
      )
    }

    return NextResponse.json(parsed.data)
  } catch (err: any) {
    // If this is a quota/429 or anything else, use a mock so dev can continue
    if (err?.status === 429 || err?.code === "insufficient_quota") {
      return NextResponse.json(pickMock())
    }
    console.error("OpenAI failed:", err)
    return NextResponse.json({ error: "Generation failed" }, { status: 500 })
  }
}
