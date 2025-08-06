# Overview

GATE Practice Hub is a comprehensive web-based practice platform for GATE (Graduate Aptitude Test in Engineering) exam preparation with GATE Overflow integration. The application provides an interactive learning environment featuring 70,000+ practice questions across 7 core GATE subjects. Built with modern web technologies, it offers personalized progress tracking, timed practice sessions, and detailed performance analytics to help students prepare effectively for the GATE examination.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing, chosen over React Router for smaller bundle size
- **UI Components**: Shadcn/ui component library built on Radix UI primitives, providing accessible and customizable components
- **Styling**: Tailwind CSS with CSS variables for consistent theming and dark mode support
- **State Management**: TanStack Query (React Query) for server state management, caching, and background updates
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers for type-safe form handling

## Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Authentication**: Replit Auth integration with OpenID Connect for secure user authentication
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple) for persistent login state
- **API Design**: RESTful endpoints following conventional patterns for subjects, questions, user answers, and progress tracking

## Database Architecture
The system uses PostgreSQL with Drizzle ORM, featuring four main entities:

- **Subjects**: Seven comprehensive GATE subjects covering the complete syllabus including Probability & Statistics, Linear Algebra, Calculus & Optimization, Programming & Data Structures, Database Management, Machine Learning, and AI
- **Questions**: Practice questions with multiple choice options, difficulty levels, topic classification, year attribution, and GATE-specific metadata
- **User Answers**: Tracks user responses, correctness verification, and timestamps for progress analytics
- **User Progress**: Subject-wise progress tracking with completion rates and performance metrics
- **Notes**: User-generated notes that can be associated with subjects or specific questions
- **Practice Sessions**: Timed practice sessions with comprehensive analytics

## Development Setup
- **Monorepo Structure**: Shared schema between client and server in `/shared` directory for type consistency
- **Build Process**: Vite for frontend bundling with hot module replacement, esbuild for efficient server bundling
- **Development Tools**: TypeScript for type safety, ESLint and Prettier for code quality
- **Database Migrations**: Drizzle Kit for schema management and database migrations

## Authentication & Security
- **Replit Auth Integration**: OAuth 2.0/OpenID Connect flow with secure token handling
- **Session Security**: HTTP-only cookies with secure flags and proper CSRF protection
- **Database Security**: Parameterized queries through Drizzle ORM to prevent SQL injection

# External Dependencies

## Database Services
- **PostgreSQL**: Primary database for storing user data, questions, progress tracking, and session management
- **Neon Database**: Serverless PostgreSQL provider with connection pooling via @neondatabase/serverless

## Authentication Services
- **Replit Auth**: OpenID Connect provider for user authentication and authorization
- **OpenID Client**: Industry-standard authentication protocol implementation

## UI and Component Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives for building accessible components
- **Tailwind CSS**: Utility-first CSS framework for consistent styling and responsive design
- **Lucide React**: Modern icon library providing scalable vector icons

## Data Management
- **TanStack Query**: Server state management with intelligent caching, background updates, and optimistic updates
- **React Hook Form**: Performant forms library with minimal re-renders and built-in validation
- **Zod**: Runtime type validation for form inputs and API responses

## Development and Build Tools
- **Vite**: Fast build tool with hot module replacement and optimized production builds
- **TypeScript**: Static type checking for enhanced developer experience and code reliability
- **esbuild**: Fast JavaScript bundler for server-side code compilation
- **Drizzle Kit**: Database schema management and migration tools