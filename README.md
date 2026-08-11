# Expense Document Printer

Web app for generating monthly expense statements for **Morhum Bir Muktijodha Sadequl Islam Atimkhana**. Fill in the form, preview live, save to Supabase, and download PDF/DOCX.

## Features

- Live document preview (updates as you type)
- PDF download (exact template layout with letterhead and signature)
- DOCX download (fills the original Word template)
- Auto-save to Supabase on every download
- Reports page with analytics (totals, monthly breakdown, top categories)
- Login required for all access (in-house only)
- Daily cron keep-alive to prevent Supabase free tier pause
- `robots.txt` blocks search engine indexing

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the SQL in `supabase/migrations/001_initial.sql` in the SQL Editor
3. Create an admin user: **Authentication → Users → Add user** (email + password)

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase keys and app URL.

```bash
cp .env.example .env.local
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

> PDF generation works on Vercel. Locally, use **Download DOCX** or deploy to Vercel for PDF.

## Deploy to Vercel

1. Push to GitHub and import in [vercel.com](https://vercel.com)
2. Add all env vars from `.env.example`
3. Set `NEXT_PUBLIC_APP_URL` to your production URL
4. Cron job runs daily at 6:00 UTC via `vercel.json` to ping Supabase

### Keep-alive (Supabase free tier)

Supabase pauses inactive free projects after **7 days**. This app includes:

- `db_heartbeat` table
- `/api/keep-alive` endpoint
- Vercel Cron (daily) — requires **CRON_SECRET** env var

Vercel automatically sends `Authorization: Bearer <CRON_SECRET>` to cron routes when `CRON_SECRET` is set.

## Template

The original Word template lives at:

`template/Morhum Bir Muktijodha Sadequl Islam Atimkhana.docx`

Letterhead logo and signature images are in `public/`.
