# MeetAI - AI-Powered Meeting Platform

A modern, responsive platform for managing AI-assisted meetings with custom agents, real-time video calls, transcript processing, and automated summaries. Built with Next.js App Router, powered by Better Auth, Drizzle ORM, Stream Video, Inngest, and Google Gemini.

MeetAI Logo (`public/logo.svg`)

## 🌟 Features

### User-Facing Features
- **Secure Authentication** - Email/password login plus GitHub and Google OAuth.
- **Dashboard Overview** - At-a-glance metrics for meetings, statuses, and agents.
- **Agent Management** - Create, update, search, and remove AI agents with custom instructions.
- **Meeting Management** - Schedule, filter, edit, cancel, and delete meetings.
- **Meeting Status Lifecycle** - Track meetings through upcoming, active, processing, completed, and cancelled states.
- **Real-Time Video Calls** - Join/start meeting rooms backed by Stream Video.
- **Transcript & Recording Links** - Access generated transcript and recording artifacts when available.
- **AI Meeting Summaries** - Automatically generate markdown summaries after transcription is ready.
- **Responsive Dashboard UI** - Mobile-friendly layouts using modern component primitives.
- **Error/Loading Empty States** - Purpose-built UX states for resilient data fetching.

### Platform & Internal Features
- **Type-Safe API Layer** - End-to-end typed procedures with tRPC.
- **Background Processing** - Inngest function processes transcript JSONL and writes summaries.
- **Webhook-Driven Call Updates** - Stream webhook events update meeting statuses and assets.
- **Database Migrations** - Drizzle schema + migration workflow for PostgreSQL.
- **Avatar Generation** - Dynamic avatars for users and agents via DiceBear.

## 🛠️ Tech Stack

### Frontend
- **Next.js 15.5.4** - React framework with App Router.
- **React 19.0.0** - UI library.
- **Tailwind CSS 4** - Utility-first styling.
- **Radix UI** - Accessible primitives for UI components.
- **TanStack Query 5.76.1** - Data fetching and caching.
- **TanStack Table 8.21.3** - Table rendering for list views.

### Backend & Services
- **Better Auth 1.2.8** - Authentication and session handling.
- **Drizzle ORM 0.43.1** - Database ORM.
- **Neon Serverless 1.0.0** - PostgreSQL driver/infrastructure.
- **tRPC 11.x** - Type-safe API contracts.
- **Stream Video SDK 1.21.3** - Real-time calling and webhooks.
- **Inngest 3.44.0** - Background workflow engine.
- **Google Gemini (`@google/genai` 1.21.0)** - AI text generation for summaries and speech-response endpoint.

### Validation & Forms
- **React Hook Form 7.62.0** - Form state and validation handling.
- **Zod 4.1.13** - Runtime schema validation.
- **@hookform/resolvers 5.2.1** - Zod + RHF integration.

### Development Tools
- **TypeScript 5** - Static typing.
- **ESLint 9** - Linting.
- **Drizzle Kit 0.18.1** - Migration generation and database tooling.
- **PostCSS + @tailwindcss/postcss** - CSS build pipeline.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18+ recommended)
- **npm** (or another package manager)
- **PostgreSQL database URL** (Neon recommended)
- **Stream Video account** (API key + secret)
- **Google AI Studio key** (Gemini API key)
- **OAuth app credentials** (GitHub/Google, optional but supported)

## 🚀 Installation

### 1) Clone the repository
```bash
git clone <repository-url>
cd mini
```

### 2) Install dependencies
```bash
npm install
```

### 3) Configure environment variables
Create your local env file from the template:

```bash
cp .env.example .env.local
```

Populate all required variables in `.env.local`:

```env
# Database Configuration (Neon PostgreSQL)
DATABASE_URL=

# Authentication (Better Auth)
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

# GitHub OAuth
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Google AI (Gemini)
GEMINI_API_KEY=

# Stream Video
NEXT_PUBLIC_STREAM_VIDEO_API_KEY=
STREAM_VIDEO_SECRET_KEY=

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4) Prepare the database
Generate and run migrations:

```bash
npm run db:generate
npm run db:migrate
```

### 5) Start development server
```bash
npm run dev
```

The app runs at `http://localhost:3000`.

## 💻 Usage

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm run start
```

### Linting
```bash
npm run lint
```

### Database Tooling
```bash
npm run db:generate
npm run db:migrate
npm run db:studio
```

### Local Webhook Tunnel
```bash
npm run dev:webhook
```

> Note: `dev:webhook` currently uses a hardcoded ngrok URL in `package.json`; update it to your own tunnel/domain as needed.

## 📁 Project Structure

```bash
mini/
├── public/                          # Static assets (logo, state illustrations, icons)
├── src/
│   ├── app/                         # Next.js App Router
│   │   ├── (auth)/                  # Auth route group (sign-in, sign-up)
│   │   ├── (dashboard)/             # Main app route group (home, agents, meetings, upgrade)
│   │   ├── api/
│   │   │   ├── ai/process-speech/   # Gemini-based speech-to-response endpoint
│   │   │   ├── auth/[...all]/       # Better Auth API routes
│   │   │   ├── inngest/route.ts     # Inngest event handler endpoint
│   │   │   ├── trpc/[trpc]/         # tRPC handler
│   │   │   └── webhook/             # Stream call webhook handler
│   │   ├── call/[meetingId]/        # Video call room entry
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                      # Reusable UI primitives (Radix + Tailwind)
│   │   └── *.tsx                    # Shared app components (tables, dialogs, states)
│   ├── db/
│   │   ├── index.ts                 # Drizzle database instance
│   │   └── schema.ts                # User/session/account/agents/meetings schema
│   ├── hooks/                       # Reusable React hooks
│   ├── inngest/
│   │   ├── client.ts
│   │   └── functions.ts             # Meeting transcript processing workflow
│   ├── lib/                         # Auth/stream/avatar/shared utilities
│   ├── modules/                     # Feature modules (auth, home, agents, meetings, call, upgrade)
│   ├── trpc/                        # tRPC setup and router composition
│   └── constants.ts                 # App constants (pagination limits, etc.)
├── drizzle.config.ts                # Drizzle Kit config
├── next.config.ts                   # Next.js config
├── package.json                     # Scripts and dependencies
└── README.md                        # This file
```

## 🔥 Database Setup

### Core Tables
The platform uses the following key tables:

- `user`
- `session`
- `account`
- `verification`
- `agents`
- `meetings`

### Meeting Status Enum
Meeting lifecycle values:

- `upcoming`
- `active`
- `processing`
- `completed`
- `cancelled`


## 📄 License

This project is proprietary and confidential. All rights reserved.

## 🙏 Acknowledgments

- Stream Video for real-time meeting infrastructure
- Better Auth for modern authentication flows
- Drizzle ORM and Neon for typed PostgreSQL workflows
- Google Gemini for AI-powered meeting summarization
