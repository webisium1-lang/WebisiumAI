# Overview

Webisium is an AI-powered SaaS platform for creating professional websites. The application offers tiered subscription plans (Classic €12/month, Medium €29/month, Big €69/month) with progressively advanced features including AI content generation, visual drag-and-drop editing, e-commerce capabilities, and automated billing. The platform uses OpenAI for content generation and Stripe for payment processing, targeting users who want to quickly build websites without technical expertise.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses React 18 with TypeScript, built with Vite for fast development and bundling. The application follows a component-based architecture with pages organized in `client/src/pages/` and reusable components in `client/src/components/`. Routing is handled by Wouter (lightweight alternative to React Router), and state management uses TanStack Query for server state and caching. The UI is built with Tailwind CSS and shadcn/ui components for consistent styling and accessibility.

## Backend Architecture
The server uses Express.js with TypeScript, providing RESTful API endpoints for all application functionality. The architecture separates concerns with dedicated service layers for Stripe payments (`server/services/stripe.ts`), OpenAI integration (`server/services/openai.ts`), and PDF generation (`server/services/pdf.ts`). Authentication is handled through Replit's OpenID Connect integration, with session management using PostgreSQL-backed sessions.

## Data Storage
The application uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema defines core entities including Users, Sites, Products, Orders, Invoices, and BlogPosts. The database design supports multi-tenancy with user-owned resources and proper foreign key relationships. Session storage is also PostgreSQL-based for authentication persistence.

## Authentication & Authorization
Authentication is managed through Replit's OpenID Connect provider, eliminating the need for custom user management. The system uses session-based authentication with secure HTTP-only cookies. Authorization is enforced at the API level with middleware that checks user authentication status and resource ownership.

# External Dependencies

## Payment Processing
Stripe is integrated for subscription management and payment processing. The system handles webhooks for subscription status updates, supports multiple pricing tiers, and generates PDF invoices using PDFKit. Stripe Checkout is used for a secure payment flow.

## AI Integration
OpenAI GPT integration provides content generation capabilities for websites, including titles, taglines, SEO content, and full site generation. The service includes fallback mock responses when API keys are not available for development.

## UI Component Library
shadcn/ui provides accessible, customizable React components built on Radix UI primitives. The design system uses CSS variables for theming and supports both light and dark modes.

## Development Tools
The application uses ESBuild for server-side bundling, Drizzle Kit for database migrations, and includes Replit-specific plugins for development environment integration. TypeScript provides type safety across the full stack.

## Hosting & Deployment
Designed for deployment on Replit with automatic subdomain hosting for generated sites. The architecture supports custom domain configuration for premium users and includes static file serving for published websites.