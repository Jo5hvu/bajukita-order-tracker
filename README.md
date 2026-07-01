# Bajukita Order Tracker

Next.js tracker for Bajukita shirt printing orders, stock, invoices, and WhatsApp updates.

## Supabase Setup

1. Create a new Supabase project.
2. Open the Supabase SQL Editor.
3. Run the SQL in `supabase/bajukita_schema.sql`.
4. Copy your new project values into `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Local Commands

```bash
npm install
npm run dev
npm run build
```
