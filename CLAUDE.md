# CLAUDE.md

This file provides guidance when working with code in this repository.

## Architecture Overview

AI Promo Video - an AI-powered promo video creation tool. Users upload product images, chat with AI (Gemini) to generate storyboard scripts, and produce videos via Seedance.

### Tech Stack

- **Framework**: TanStack Start (full-stack React framework)
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Better Auth with email/password and Google OAuth
- **Styling**: Tailwind CSS with Radix UI components
- **File Storage**: AWS S3/R2 with presigned URL uploads
- **TypeScript**: Full type safety throughout

### Project Structure

- `src/routes/` - File-based routing with TanStack Router
- `src/components/` - React components with `ui/` subfolder for base components
- `src/db/` - Database configuration and schema
- `src/data-access/` - Data access layer
- `src/fn/` - Server functions and middleware
- `src/hooks/` - Custom React hooks
- `src/queries/` - TanStack Query definitions
- `src/utils/` - Utility functions
- `src/config/` - Environment configuration

### Key Patterns

- **Layered Architecture**: Routes → Components → Hooks → Queries → Fn → Data Access
- **Data Fetching**: TanStack Query with custom hooks
- **Authentication**: Better Auth with session management
- **File Uploads**: Presigned URLs for direct S3/R2 uploads

## Development Commands

```bash
npm run dev          # Start dev server on port 3000
npm run build        # Build for production
npm run db:up        # Start PostgreSQL Docker
npm run db:down      # Stop PostgreSQL Docker
npm run db:migrate   # Run migrations
npm run db:generate  # Generate migration files
npm run db:studio    # Open Drizzle Studio
```

## Docs

- `docs/authentication.md` - Auth setup
- `docs/architecture.md` - Layered architecture
- `docs/tanstack.md` - TanStack Start patterns
- `docs/ux.md` - UX guidelines
- `docs/file-uploads.md` - File upload system
