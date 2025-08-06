# Overview

GATE Practice Hub is a comprehensive web-based practice platform for GATE (Graduate Aptitude Test in Engineering) exam preparation with GATE Overflow integration. The application provides an interactive question-and-answer interface covering the complete GATE syllabus with 10,000 questions per subject (70,000 total). It includes all seven major GATE subjects: Probability and Statistics, Linear Algebra, Calculus and Optimization, Programming/Data Structures/Algorithms, Database Management, Machine Learning, and AI/Search/Logic/Reasoning. Users can practice questions from GATE Overflow database, track their answers and progress, and take both subject-level and question-specific notes. It features a clean, modern three-panel interface with subject-based organization, answer tracking, progress statistics, question import system, and an integrated note-taking system to help students prepare effectively for the GATE examination.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight React router alternative)
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming support
- **State Management**: TanStack Query (React Query) for server state management
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **API Design**: RESTful API endpoints following conventional patterns
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)

## Data Model
The application uses four main entities:
- **Subjects**: Seven comprehensive GATE subjects covering the complete syllabus:
  - Probability and Statistics (25 questions)
  - Linear Algebra (20 questions) 
  - Calculus and Optimization (20 questions)
  - Programming, Data Structures and Algorithms (35 questions)
  - Database Management and Warehousing (25 questions)
  - Machine Learning (30 questions)
  - AI: Search, Logic & Reasoning (25 questions)
- **Questions**: 70,000 practice questions (10,000 per subject) with multiple choice options, difficulty levels, topic classification, year attribution, and GATE-specific metadata covering all syllabus areas, sourced from GATE Overflow database
- **User Answers**: Tracks user responses, correctness verification, and answer timestamps for comprehensive progress tracking across all questions
- **Notes**: User-generated notes that can be associated with subjects (general topic notes) or specific questions (question-specific insights and solution approaches)

## GATE Overflow Integration
- **Question Import System**: Automated scraping and import of questions from GATE Overflow database
- **Respectful Data Access**: Rate-limited requests and proper attribution to GATE Overflow
- **Admin Panel**: Web interface for importing questions by subject or in bulk (up to 10,000 per subject)
- **Background Processing**: Large imports run in background to avoid timeouts
- **Question Quality**: All imported questions include explanations, proper categorization, and source attribution

## Development Setup
- **Monorepo Structure**: Shared schema between client and server in `/shared` directory
- **Build Process**: Vite for frontend bundling, esbuild for server bundling
- **Development Server**: Hot module replacement with Vite middleware integration
- **Type Safety**: Comprehensive TypeScript configuration with strict mode enabled

## Key Design Patterns
- **Component Composition**: Heavy use of compound components and render props patterns
- **Custom Hooks**: Encapsulation of complex state logic and API interactions
- **Interface Segregation**: Storage interface allows switching between in-memory and database implementations
- **Error Boundaries**: Comprehensive error handling with toast notifications

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL database (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe ORM with schema migrations
- **Connection**: Uses DATABASE_URL environment variable for connection string

## UI Libraries
- **Radix UI**: Accessible, unstyled UI primitives for complex components
- **Lucide React**: Icon library for consistent iconography
- **Tailwind CSS**: Utility-first CSS framework with custom design system

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **React Query**: Server state management and caching
- **Zod**: Runtime type validation and schema definition

## Deployment
- **Replit Integration**: Optimized for Replit deployment with development banner and cartographer support
- **Build Output**: Client builds to `/dist/public`, server builds to `/dist`
- **Environment**: Supports both development and production configurations