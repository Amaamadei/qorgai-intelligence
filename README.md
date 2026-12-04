# QORGAI Intelligence

Situational analytics platform for municipal service requests. Demonstrates how city requests can be unified, classified, mapped, and analyzed.

## Features

- **Dashboard** - Overview with statistics and case list
- **Map View** - Interactive map with filters and markers
- **Case Details** - Side panel with AI analysis and similar cases
- **Network Graph** - Visualize connections between related cases
- **AI Analyst** - Chat interface for querying case data

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- MapLibre GL JS
- React Flow
- Gemini AI (optional)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_MAPTILER_KEY` | No | Maptiler API key for map tiles |
| `GEMINI_API_KEY` | No | Google Gemini API key for AI features |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Supabase service role key (server-only) |

The app works in **demo mode** without any API keys, using synthetic data.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── globals.css        # Global styles & CSS variables
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main dashboard
├── components/            # React components
│   ├── Sidebar.tsx
│   ├── Header.tsx
│   ├── CaseCard.tsx
│   ├── CaseDetailPanel.tsx
│   ├── FilterPanel.tsx
│   ├── MapComponent.tsx
│   ├── NetworkGraph.tsx
│   └── AIAnalyst.tsx
├── data/                  # Mock data
│   └── cases.ts           # 56 demo cases
├── lib/                   # Utilities
│   ├── analytics.ts       # Filtering, sorting, stats
│   └── ai.ts              # AI integration
└── types/                 # TypeScript types
    └── case.ts
```

## Demo Data

56 synthetic cases across 6 categories:
- Water & Sewage (8)
- Street Lighting (8)
- Roads & Transport (8)
- Waste Management (8)
- Public Infrastructure (8)
- Other (16)

Cases include geographic clustering for demonstrating network analysis.

## AI Features

The AI Analyst provides:
- Case classification & summarization
- Pattern detection across cases
- Priority assessment
- Natural language Q&A about case data

Requires `GEMINI_API_KEY` for live AI. Falls back to demo responses.

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Supabase Setup

1. Create Supabase project
2. Run `supabase-schema.sql` in SQL Editor
3. Add credentials to environment variables

## License

MIT