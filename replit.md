# Overview

Wellseen is an AI-powered, patient-centric wellness platform MVP that enables users to check in their mood, receive GPT-based wellness suggestions, and log lifestyle data. The current MVP focuses on a polished user experience with core mood tracking and AI suggestions, while showcasing future integrations through "Coming Soon" sections. Features include monetizable wellness reports, user feedback collection, and preparation for Apple Health, EMR, and social challenges integration. Built as a full-stack web application with React frontend and Node.js/Express backend.

# User Preferences

Preferred communication style: Simple, everyday language.
Project Focus: Polish the MVP into "Wellseen" with calm wellness theme, monetizable features ($15/month wellness reports), feedback collection, and demo-ready mobile responsive design. Core flow: login > mood check-in > AI suggestion > feedback collection.

## Design Principles
- Minimal UI: only what's necessary, like one clear button at a time
- Emotional design: soothing, soft animations, human-centered copy
- Consistency: layout, colors, tone of voice are all uniform
- Obvious navigation: no tutorials needed. Feels intuitive and alive
- Treat the product like art: beautiful type, form = function
- Create a relationship between user and interface
- This is not just software. It's a companion in your wellbeing journey.

# System Architecture

## Frontend Architecture
The client-side is built with React 18 using TypeScript and modern hooks-based patterns. The UI framework leverages shadcn/ui components with Radix UI primitives for accessibility, styled with Tailwind CSS for responsive design. React Query (TanStack Query) handles server state management and API caching, while Wouter provides lightweight client-side routing. The application follows a mobile-first responsive design with dedicated mobile navigation components.

## Backend Architecture
The server uses Express.js with TypeScript in ESM mode, providing a RESTful API architecture. Multiple deployment options available:
- **Development**: TypeScript with tsx (`npm run dev`)
- **Production**: Built with esbuild (`npm run build` then `npm start`)
- **Standalone**: Pure Node.js ES modules (`node server/index.js`)

Authentication is handled through Replit's OpenID Connect (OIDC) integration with Passport.js for session management. The application implements a service-oriented architecture with separate modules for AI services, storage operations, and object storage management. Database operations use Drizzle ORM for type-safe SQL queries.

## Recent Updates (Aug 2025)
- ✅ **Supabase Integration**: Complete database connectivity with fallback error handling
- ✅ **Node.js Compatibility**: Standalone server/index.js for pure Node.js deployment
- ✅ **API Endpoints**: /api/check-in, /api/wellness-suggestions, /api/health all functional
- ✅ **Production Ready**: ES module support, error handling, CORS configuration

## Database Design
PostgreSQL serves as the primary database with Neon as the serverless provider. The schema includes comprehensive tables for users, health metrics, mood entries, nutrition data, medications, activities, wellness suggestions, challenges, friendships, and EMR data. All tables use UUID primary keys and include proper foreign key relationships and indexing for performance.

## AI Integration
OpenAI's GPT-4o model powers two core AI features: nutritional analysis from food images and personalized wellness suggestions. The AI service accepts base64-encoded images for food analysis, returning structured nutritional data including calories, macronutrients, and confidence scores. The wellness suggestion engine considers user patterns to recommend breathing exercises, physical activities, nutrition advice, and mood interventions.

## File Storage
Google Cloud Storage integration handles user-uploaded files, particularly food photos for nutritional analysis. The system implements a sophisticated access control layer (ACL) for secure file sharing and permissions management. Object storage operations support both public and private access patterns with metadata-based policy enforcement.

## Authentication & Security
Replit Auth provides OAuth2/OIDC authentication with session management via PostgreSQL-backed session storage. The system enforces authentication middleware on protected routes and implements proper CORS and security headers. User sessions include role-based access patterns and secure cookie handling.

## State Management
The frontend uses React Query for server state with optimistic updates and background synchronization. Local component state is managed with React hooks, while form handling leverages React Hook Form with Zod schema validation. The application implements proper error boundaries and loading states throughout the user interface.

# External Dependencies

## Cloud Services
- **Supabase**: Primary database provider for user data, mood tracking, and wellness suggestions
- **Neon Database**: Secondary PostgreSQL hosting for comprehensive health data
- **Google Cloud Storage**: Object storage for user-uploaded files and images
- **Replit Authentication**: OAuth2/OIDC identity provider and session management
- **OpenAI API**: GPT-4o model for AI-powered nutrition analysis and wellness suggestions

## Key Libraries
- **React Query**: Server state management and API caching
- **Drizzle ORM**: Type-safe database operations and schema management
- **shadcn/ui**: Component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Uppy**: File upload handling with progress tracking and dashboard UI
- **Passport.js**: Authentication middleware for Node.js
- **Zod**: Schema validation for forms and API data

## Development Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking across frontend and backend
- **ESBuild**: Backend bundling for production deployment
- **PostCSS**: CSS processing with Tailwind CSS integration