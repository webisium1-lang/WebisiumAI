# Webisium - AI-Powered Website Builder

Webisium is a comprehensive SaaS platform that allows users to create professional websites in minutes using AI technology. The platform offers tiered subscription plans with features ranging from basic site creation to advanced e-commerce functionality.

## 🚀 Features

### Core Features
- **AI-Powered Website Generation**: Create complete websites using OpenAI GPT-5
- **Visual Drag & Drop Editor**: Intuitive WYSIWYG editor for site customization
- **Responsive Design**: Mobile-first, fully responsive websites
- **SEO Optimization**: Built-in SEO tools and meta tag management
- **Real-time Preview**: Live preview of changes as you build

### Subscription Plans

#### Classic (€12/month)
- Site vitrine (3 pages)
- IA basique : titres & slogans
- Upload logo + choix de thème (3 templates)
- Export HTML (.zip) + hébergement monsite.webisium.io
- Support email (48h)

#### Medium (€29/month)
- Everything in Classic, plus:
- Pages illimitées
- IA avancée : textes longs + SEO suggestions
- Formulaire de contact & galerie photo
- Blog simple (CRUD articles)
- Hébergement + domaine personnalisé (setup guidé)
- Support prioritaire (<24h)

#### Big (€69/month)
- Everything in Medium, plus:
- IA PRO : génération complète du site en 1 click (textes + images)
- Éditeur visual drag & drop illimité
- E-commerce complet (produits, commandes, paiements Stripe)
- Blog avancé avec génération IA + planification
- Facturation automatique & PDF invoices
- Support chat en direct

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Wouter** for routing
- **TanStack Query** for state management
- **React Hook Form** for form handling
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **Prisma** ORM with PostgreSQL
- **Replit Auth** for authentication
- **Stripe** for payments and subscriptions
- **OpenAI GPT-5** for AI content generation
- **PDFKit** for invoice generation

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Stripe account (for payments)
- OpenAI API key (for AI features)
- Replit account (for authentication)

### Environment Setup

1. Copy the environment file:
```bash
cp .env.example .env
