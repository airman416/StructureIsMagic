# PDF Feedback AI

## Overview

PDF Feedback AI is a web application that provides intelligent, teacher-like feedback on PDF documents. Users can upload a PDF file and receive AI-generated annotations including highlights, underlines, strikethroughs, and inline comments. The application features a playful, educational design aesthetic combining handwritten typography with modern UI components, creating an approachable yet professional grading experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, built using Vite as the build tool and development server.

**Routing**: Wouter for lightweight client-side routing. The application has a simple single-page structure with a Home page and a 404 fallback.

**UI Component Library**: Shadcn/ui (New York variant) with Radix UI primitives for accessible, unstyled components. Tailwind CSS for styling with custom design tokens.

**State Management**: 
- React Query (@tanstack/react-query) for server state management and API calls
- Local React state (useState) for UI state like upload/processing/results flow
- No global state management library - component-level state is sufficient

**Design System**:
- Custom handwritten fonts (Caveat/Kalam) for headings paired with clean sans-serif (DM Sans/Inter) for body text
- Playful doodle-style borders and marker highlight effects using SVG graphics
- Framer Motion for animations and transitions
- Color palette based on educational markup colors (yellow, pink, green highlights)

**File Upload**: React Dropzone for drag-and-drop PDF upload functionality with file validation (PDF only, 10MB limit).

### Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js.

**API Structure**: RESTful API with a single primary endpoint:
- `POST /api/process-pdf` - Accepts multipart/form-data with PDF file, processes it, and returns annotated PDF

**File Processing**:
- Multer for handling multipart file uploads with in-memory storage
- pdf-parse for text extraction from uploaded PDFs
- pdf-lib for programmatic PDF manipulation and annotation

**AI Integration**: Google Gemini AI (@google/genai) for analyzing PDF content and generating markup suggestions. The AI receives extracted text and uses function calling with predefined tools to specify annotation locations and types.

**PDF Processing Pipeline**:
1. Extract text content from uploaded PDF
2. Send text to Gemini AI with markup tool definitions
3. AI returns structured annotation data (highlights, underlines, comments)
4. Apply annotations to original PDF using pdf-lib
5. Return annotated PDF as blob URL to client

### Data Storage Solutions

**Current Implementation**: In-memory storage (MemStorage class) for user data. No persistent database configured yet.

**Prepared for Database**: 
- Drizzle ORM configured for PostgreSQL with @neondatabase/serverless driver
- Schema definitions in shared/schema.ts
- Database configuration in drizzle.config.ts expects DATABASE_URL environment variable
- Migration system set up with `db:push` script

**Rationale**: The application currently doesn't require authentication or persistent storage - PDFs are processed on-demand and results are returned immediately. The database infrastructure is prepared for future features like user accounts, saved documents, or feedback history.

### Authentication and Authorization

**Current State**: No authentication required. The application is designed for anonymous, one-time PDF processing.

**Design Decision**: This simplifies user experience and reduces friction for users who want quick feedback without creating accounts. All processing is stateless and session-independent.

### External Dependencies

**AI Service**: Google Gemini API
- Purpose: Natural language processing to analyze PDF content and generate intelligent feedback
- Integration: Function calling interface with custom markup tools (add_highlight, add_underline, add_strikethrough, add_comment)
- Configuration: Requires GEMINI_API_KEY environment variable

**Database Provider**: Neon (PostgreSQL)
- Purpose: Prepared for future persistent storage needs
- Integration: Serverless Postgres via @neondatabase/serverless
- Configuration: Requires DATABASE_URL environment variable (currently optional)

**SVG Graphics Resources**:
- svgbox.net for decorative brush/marker effects
- Custom SVG patterns for doodle borders and underlines
- Used to create the playful, handwritten markup aesthetic

**Font Services**: Google Fonts
- Caveat/Kalam for handwritten-style headings
- DM Sans/Inter for readable body text
- Preconnected in HTML for performance

**Development Tools**:
- Replit-specific plugins for development experience (cartographer, dev-banner, runtime error overlay)
- ESBuild for server-side bundling in production
- TypeScript for type safety across full stack