# CivicAI

A hackathon-ready AI city complaint management system built with Next.js 14, Supabase, and the Claude API.

## Features
- **AI Classification**: Automatically categorizes issues by department and urgency level.
- **Duplicate Detection**: Merges similar complaints from the same area to avoid redundant dispatches.
- **Smart Priority Queue**: Admin dashboard that highlights critical, untouched issues first.
- **Modern UI**: Built with Tailwind CSS and Framer Motion for a premium, responsive experience.

## Tech Stack
- Next.js 14 (App Router)
- Tailwind CSS 4
- Supabase (Database & Auth)
- Claude API (Anthropic `claude-sonnet-4-20250514`)
- Vercel (Deployment)

## Setup Instructions

### 1. Database Setup (Supabase)
Run the following SQL in your Supabase SQL Editor:

```sql
-- Create complaints table
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id VARCHAR(50) UNIQUE NOT NULL,
    original_text TEXT NOT NULL,
    cleaned_text TEXT,
    urgency VARCHAR(20) CHECK (urgency IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    department VARCHAR(50) CHECK (department IN ('Roads', 'Water', 'Electricity', 'Sanitation', 'Traffic', 'Safety', 'Noise', 'Emergency', 'Other')),
    status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved', 'escalated')),
    summary TEXT,
    tags TEXT[],
    action_suggestion TEXT,
    location TEXT NOT NULL,
    report_count INTEGER DEFAULT 1,
    merged_ids UUID[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Create activity_log table
CREATE TABLE activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID REFERENCES complaints(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL,
    note TEXT,
    admin_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. Environment Variables
Create a `.env.local` file with the following:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
CLAUDE_API_KEY=your_claude_api_key
```

### 3. Install & Run Locally
```bash
npm install
npm run dev
```

### 4. Seed Data
To populate the database with 25 sample complaints:
```bash
npx tsx scripts/seed.ts
```

## Demo Script (60 seconds)
1. **Submit messy complaint**: Go to `/submit` and enter a messy, unstructured issue. Watch AI clean and classify it live.
2. **Submit duplicate**: Submit the exact same issue again. See the system flag it as a duplicate and merge it into the existing ticket.
3. **Admin dashboard**: Go to `/admin` and view the priority queue (`/admin/queue`). Change the status of an issue to see real-time updates.
4. **Analytics charts**: View the charts on `/admin` to see the breakdown by department and urgency.
5. **Public tracker**: Take the ticket ID from step 1 and track it on `/track`.
