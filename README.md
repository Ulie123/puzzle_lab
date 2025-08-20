# Puzzle Lab (Next.js + Supabase + OpenAI + Stripe)

An MVP starter for an AI-generated puzzles & riddles site.
Includes:
- Supabase Auth (magic links) & Postgres tables with RLS
- OpenAI Structured Outputs for clean puzzle JSON
- Answer checking + attempts logging
- Leaderboard view & page
- Stripe Checkout scaffolding with webhook to toggle `profiles.pro`

## Quickstart

1. **Create Supabase project** and set env vars in `.env.local` (copy from `.env.local.example`).  
2. **Run SQL** in `supabase/migrations.sql` inside Supabase SQL editor.
3. **Install deps**: `npm i`  
4. **Dev**: `npm run dev` (open http://localhost:3000)

### OpenAI
- Set `OPENAI_API_KEY` in `.env.local`.

### Stripe (optional for Pro plan)
- Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `PRICE_ID`.
- Create a product/price in Stripe Dashboard.
- Update `PRICE_ID` in `.env.local` or your hosting env.

### Notes
- Public puzzles are readable by anyone; attempts require login.
- Leaderboard is a view aggregating attempts (solves + median time).

## Deploy
- Vercel or Cloudflare Pages/Workers.
- Add env vars in your hosting dashboard.
- Set the Supabase URL and keys accordingly.
