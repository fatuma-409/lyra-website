# LYRA Logistics & Trading PLC — Full-Stack Web Platform

## Deployment & Setup Guide

### 1. Database Setup (Supabase)
1. Create a new project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/migrations/001_initial_schema.sql`.
3. Enable **2FA (TOTP)** in Supabase Authentication settings for admin security.
4. Create a public Storage bucket named `lyra-media` for directive PDFs, logos, and quote attachments.

### 2. Email & Domain Authentication (Resend)
1. Create an account at https://resend.com and add your sending domain (e.g., `lyralogistics.com`).
2. Add the **SPF** (`TXT` record) and **DKIM** (`CNAME` records) provided by Resend in your DNS registrar.
3. Generate an API key (`RESEND_API_KEY`).

### 3. Seed Initial Owner & Data
1. Copy `.env.example` to `.env.local` and fill in your keys.
2. Install dependencies: `npm install`
3. Run the seed script: `npm run seed`
   - Creates Owner account: `fatumamuhammed409@gmail.com` (change temporary password immediately on first login).
   - Seeds **LYRA Logistics & Transport**, **LYRA International Trading**, **LYRA Express**, and **Demolink**.

### 4. Deploy to Vercel
1. Push this directory (`lyra-web`) to a GitHub/GitLab repository.
2. Import the repository into https://vercel.com.
3. Add all environment variables from `.env.example` in Vercel Project Settings.
4. Click **Deploy**.
