# AssetTracker Pro

## Overview
AssetTracker Pro is a full-stack web application designed for professional asset management and tracking. The system allows organizations to manage their physical assets through a comprehensive interface that includes asset creation, modification, searching, and status tracking. Built with modern web technologies, it features barcode generation, Google Sheets integration capabilities, and secure user authentication via Replit's authentication system.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using **React 18** with TypeScript, leveraging modern React patterns including hooks and functional components. The architecture follows a component-based design with clear separation of concerns:

- **Routing**: Uses Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Built on Radix UI primitives with custom styling via Tailwind CSS
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Styling**: Tailwind CSS with CSS custom properties for theming support

The frontend is organized into logical directories: components (reusable UI elements), pages (route-level components), hooks (custom React hooks), and lib (utility functions and configurations).

### Backend Architecture
The server-side uses **Express.js** with TypeScript, following a layered architecture pattern:

- **API Routes**: RESTful endpoints organized by feature (assets, authentication)
- **Database Layer**: Drizzle ORM for type-safe database operations with PostgreSQL
- **Authentication**: Integrated Replit Auth using OpenID Connect with session management
- **Services**: Separated business logic for barcode generation and Google Sheets integration
- **Storage Interface**: Abstracted data access layer supporting different storage implementations

The backend implements middleware for logging, authentication verification, and error handling.

### Data Storage Solutions
**Primary Database**: PostgreSQL using Neon serverless database for scalability. The database schema includes:
- User management tables (required for Replit Auth)
- Session storage for authentication state
- Assets table with comprehensive tracking fields (ID, category, status, assignment, location, etc.)

**ORM**: Drizzle ORM provides type-safe database operations with automatic TypeScript integration and schema validation through Zod.

### Authentication and Authorization
**Authentication Provider**: Replit's OpenID Connect authentication system handles user login/logout flows. This provides seamless integration with the Replit ecosystem while supporting external access.

**Session Management**: PostgreSQL-backed session storage using connect-pg-simple for persistent user sessions across server restarts.

**Authorization**: Role-based access control where authenticated users can access all features. The system includes mandatory user management operations required by Replit Auth.

### External Dependencies

**UI Framework**: Radix UI provides accessible, unstyled components that are customized with Tailwind CSS for consistent design.

**Database**: Neon PostgreSQL serverless database for scalable data storage with automatic connection pooling.

**Authentication**: Replit's OpenID Connect service handles user authentication flows and profile management.

**Development Tools**: 
- Vite for fast development builds and hot module replacement
- TypeScript for type safety across the entire stack
- ESBuild for production bundle optimization

**Optional Integrations**:
- Google Sheets API for asset data synchronization (configurable)
- Custom barcode generation service for asset tracking (SVG-based implementation)

The system is designed with modularity in mind, allowing for easy extension of features like additional authentication providers, alternative database backends, or enhanced reporting capabilities.