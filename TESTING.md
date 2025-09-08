# Testing Guide for Webisium

This guide provides step-by-step instructions for manually testing all features of the Webisium platform.

## Prerequisites

### Environment Setup
1. Ensure all environment variables are configured in `.env`:
   - `REPLIT_DOMAINS` - Your Replit domain
   - `SESSION_SECRET` - Secure session secret
   - `STRIPE_SECRET_KEY` - Stripe test secret key
   - `VITE_STRIPE_PUBLIC_KEY` - Stripe test publishable key
   - `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret
   - `OPENAI_API_KEY` - OpenAI API key (optional, will fallback to mock)
   - `DATABASE_URL` - PostgreSQL connection string

2. Start the application:
```bash
npm run dev
