# Overview

Webisium is an AI-powered SaaS platform like Wix for creating professional websites. The platform now features a Wix-style interface where users describe their project and the AI generates a complete website instantly. Users can then modify their site in real-time using natural language commands or add extensions like contact forms, galleries, and e-commerce features. The application offers tiered subscription plans (Classic €12/month, Medium €29/month, Big €69/month) with progressively advanced features including AI content generation, live editing capabilities, and automated billing.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses React 18 with TypeScript, built with Vite for fast development and bundling. The application follows a component-based architecture with pages organized in `client/src/pages/` and reusable components in `client/src/components/`. The new Wix-style interface includes:

- **WixLikeHome.tsx**: Main landing page with AI site generator and business templates
- **SiteBuilderEditor.tsx**: Complete site editing interface with live preview, AI modification tools, and extension management
- **Intelligent UI**: Real-time modification tools that understand natural language commands

Routing is handled by Wouter (lightweight alternative to React Router), and state management uses TanStack Query for server state and caching. The UI is built with Tailwind CSS and shadcn/ui components for consistent styling and accessibility.

## Backend Architecture
The server uses Express.js with TypeScript, providing RESTful API endpoints for all application functionality. The architecture includes new Wix-style services:

- **Site Modifier Service** (`server/services/site-modifier.ts`): AI-powered site modification engine that understands natural language requests for content, style, and layout changes
- **Extension System**: Pre-built extensions (contact forms, galleries, testimonials, e-commerce, etc.) that can be added instantly to any site
- **Intelligent AI Routes**: `/api/ai/modify-site`, `/api/ai/add-extension` for real-time site modifications

The system also includes dedicated service layers for Stripe payments, OpenAI integration, and PDF generation. Authentication is handled through Replit's OpenID Connect integration, with session management using PostgreSQL-backed sessions.

## Data Storage
The application uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema defines core entities including Users, Sites, Products, Orders, Invoices, and BlogPosts. The database design supports multi-tenancy with user-owned resources and proper foreign key relationships. Session storage is also PostgreSQL-based for authentication persistence.

## Authentication & Authorization
Authentication is managed through Replit's OpenID Connect provider, eliminating the need for custom user management. The system uses session-based authentication with secure HTTP-only cookies. Authorization is enforced at the API level with middleware that checks user authentication status and resource ownership.

# External Dependencies

## Payment Processing
Stripe is integrated for subscription management and payment processing. The system handles webhooks for subscription status updates, supports multiple pricing tiers, and generates PDF invoices using PDFKit. Stripe Checkout is used for a secure payment flow.

## AI Integration
Advanced AI integration powers the Wix-style experience:

- **Site Generation**: Complete website creation from business descriptions using OpenAI GPT
- **Real-time Modifications**: Natural language processing for instant site changes ("change the color to blue", "add a contact form", "modify the header text")
- **Extension Integration**: AI automatically integrates new features while maintaining design consistency
- **Adaptive Learning**: Continuous improvement based on user interactions and preferences
- **Multi-modal Support**: Text, design, and layout understanding for comprehensive site editing

The system includes fallback mock responses when API keys are not available for development.

## UI Component Library
shadcn/ui provides accessible, customizable React components built on Radix UI primitives. The design system uses CSS variables for theming and supports both light and dark modes.

## Development Tools
The application uses ESBuild for server-side bundling, Drizzle Kit for database migrations, and includes Replit-specific plugins for development environment integration. TypeScript provides type safety across the full stack.

## Hosting & Deployment
Designed for deployment on Replit with automatic subdomain hosting for generated sites. The architecture supports custom domain configuration for premium users and includes static file serving for published websites.