# N.O.V.A - Next-gen Optimized Voice & Assistance

An AI-powered customer support SaaS platform built fully on Next.js App Router (14/15) showcasing intelligent document routing with PgVector and dynamic NextAuth capabilities.

## Features
- **Next.js App Router**: Full stack server components and actions.
- **PgVector & Prisma**: Uses PostgreSQL native vector embeddings to store intelligence contexts mapped tightly to explicit `<Department>` tags.
- **Google OAuth via NextAuth**: Separate layouts for Customer support and Corporate dashboards.
- **Live Ticket Escalation**: Integrates with Pusher to socket-stream real-time escalation transfers dynamically into the Admin Control Panel.

## Deployment Setup (Vercel)
This repository is configured natively for seamless Vercel deployment.

1. **Database Setup**
Provision a PostgreSQL database via **Neon** or **Supabase**. Ensure that `pgvector` is enabled on your schema (e.g. `CREATE EXTENSION IF NOT EXISTS vector`).

2. **Environment Configuration**
Rename `.env.example` to `.env`.
Populate the database connection string strings, Pusher app keys, NextAuth secret, Google Keys, and the Gemini API key.

3. **Prisma Generation**
```bash
npx prisma generate
npx prisma db push
```

4. **Run Application**
```bash
npm run dev
```

Visit `http://localhost:3000` to interact with your secure Next.js architecture!
