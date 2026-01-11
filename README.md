# Therapy Session Processor (TSP) Demo

A web application for therapists to upload audio recordings of therapy sessions. The system transcribes the audio, identifies speakers, generates a summary, and creates vector embeddings for semantic search.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (Next.js + Tailwind)                      │
│  Upload Page (/) → Session Detail (/sessions/[id]) → Session List (/sessions)│
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │ REST API
┌─────────────────────────────────────▼───────────────────────────────────────┐
│                           BACKEND (NestJS)                                   │
│  SessionsController → SessionsService (orchestrates processing pipeline)     │
│                                                                              │
│  Processing Pipeline:                                                        │
│  1. TranscriptionService (OpenAI Whisper)                                    │
│  2. SpeakerDetectionService (GPT-4o)                                         │
│  3. SummarizationService (GPT-4o-mini)                                       │
│  4. VectorizationService (text-embedding-3-small)                            │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │
┌─────────────────────────────────────▼───────────────────────────────────────┐
│                    DATABASE (Supabase PostgreSQL + pgvector)                 │
│  sessions: metadata, transcript, summary, status                             │
│  session_chunks: vectorized text chunks with embeddings                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Data Model

### sessions table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| created_at | TIMESTAMPTZ | Creation timestamp |
| status | VARCHAR(50) | Processing status: pending, transcribing, detecting_speakers, summarizing, vectorizing, completed, failed |
| filename | VARCHAR(255) | Original audio filename |
| transcript_raw | TEXT | Full plain text transcript |
| transcript_segments | JSONB | Speaker-labeled segments: `[{speaker, text, start, end}]` |
| summary | TEXT | Generated session summary |
| is_vectorized | BOOLEAN | Whether embeddings have been generated |

### session_chunks table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| session_id | UUID | FK to sessions |
| chunk_index | INTEGER | Order within session |
| content | TEXT | Chunk text content |
| embedding | vector(1536) | OpenAI embedding for semantic search |

## How Transcription, Summarization, and Vectorization Work

### 1. Transcription (OpenAI Whisper)
- Audio file is sent to OpenAI's Whisper API (`whisper-1` model)
- Returns full transcript text with segment timestamps
- Supports MP3, WAV, M4A, and other common audio formats

### 2. Speaker Detection (GPT-4o)
- Raw transcript is sent to GPT-4o with a prompt to identify speakers
- Uses conversational cues to distinguish Therapist vs Patient
- Returns structured JSON with speaker-labeled segments

### 3. Summarization (GPT-4o-mini)
- Speaker-labeled transcript is sent to GPT-4o-mini
- Generates 3-5 sentence clinical summary
- Focuses on: main topics, patient emotions, therapeutic interventions

### 4. Vectorization (text-embedding-3-small)
- Full transcript is chunked into ~1000 character segments with 100 char overlap
- Each chunk is embedded using OpenAI's text-embedding-3-small (1536 dimensions)
- Embeddings stored in pgvector for fast similarity search

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions/upload` | Upload audio file, starts processing |
| GET | `/api/sessions` | List all sessions |
| GET | `/api/sessions/:id` | Get session with full details |
| POST | `/api/sessions/search` | Semantic search across sessions |

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm
- Supabase account with pgvector enabled

### 1. Clone and Install

```bash
cd tsp-project

# Backend
cd tsp-demo-be
npm install

# Frontend
cd ../tsp-demo-fe
npm install
```

### 2. Configure Environment

**Backend** (`tsp-demo-be/.env`):
```
# Database Configuration (Supabase Pooler)
DB_HOST=aws-1-us-east-1.pooler.supabase.com
DB_PORT=5432
DB_USERNAME=postgres.[project-ref]
DB_PASSWORD=your-password-here
DB_DATABASE=postgres

# OpenAI API
OPENAI_API_KEY=sk-proj-...

# Server
PORT=3001
```

Copy from `.env.example` and fill in your values.

**Frontend** (`tsp-demo-fe/.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 3. Set Up Database

Run the schema SQL in your Supabase SQL Editor:
```bash
# Or use psql
psql $DATABASE_URL -f tsp-demo-be/src/database/schema.sql
```

### 4. Start Development Servers

```bash
# Terminal 1 - Backend
cd tsp-demo-be
npm run start:dev

# Terminal 2 - Frontend
cd tsp-demo-fe
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api

## Assumptions and Tradeoffs

### Assumptions
1. **Two speakers**: System assumes therapy sessions have 2 participants (therapist + patient)
2. **Audio quality**: Assumes reasonably clear audio for accurate transcription
3. **Session length**: Designed for typical therapy sessions (30-60 minutes)

### Tradeoffs

| Decision | Choice | Tradeoff |
|----------|--------|----------|
| **Processing model** | Synchronous with polling | Simpler implementation; no background job queue needed. Could timeout for very long sessions. |
| **Speaker detection** | GPT-based | No true diarization (speaker embedding). Works well for clear conversations but may misattribute in overlapping speech. |
| **Vectorization chunking** | Fixed-size chunks | Simple and predictable. More sophisticated semantic chunking could improve search quality. |
| **Embedding model** | text-embedding-3-small | Good balance of cost and quality. Larger model (3-large) would give better search but 2x cost. |
| **Frontend state** | React hooks only | Sufficient for this app size. Would add Zustand/Redux for more complex state needs. |

### Out of Scope (per requirements)
- Authentication and permissions
- Background job processing
- Cloud deployment
- File storage (audio files not persisted after processing)

## Project Structure

```
tsp-project/
├── tsp-demo-be/                 # NestJS Backend
│   ├── src/
│   │   ├── sessions/            # Main module - controller, service, entities
│   │   ├── transcription/       # OpenAI Whisper integration
│   │   ├── speaker-detection/   # GPT-4o speaker identification
│   │   ├── summarization/       # GPT-4o-mini summarization
│   │   ├── vectorization/       # Embeddings + pgvector
│   │   └── database/            # SQL schema
│   └── .env
│
├── tsp-demo-fe/                 # Next.js Frontend
│   ├── src/
│   │   ├── app/                 # Pages (upload, session detail, list)
│   │   ├── components/          # UI and feature components
│   │   ├── hooks/               # Custom React hooks
│   │   ├── lib/                 # API client, utilities
│   │   └── types/               # TypeScript types
│   └── .env.local
│
└── README.md
```

## Testing the Application

1. Start both servers (backend on 3001, frontend on 3000)
2. Navigate to http://localhost:3000
3. Upload an audio file (MP3, WAV, M4A)
4. Watch real-time processing status updates
5. View transcript with speaker labels and summary
6. Go to Sessions list and try semantic search
