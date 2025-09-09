import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertSiteSchema, insertBlogPostSchema } from "@shared/schema";
import { z } from "zod";

// Environment validation function
function validateEnvironment() {
  const requiredEnvVars = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: process.env.PORT || '5000',
    DATABASE_URL: process.env.DATABASE_URL,
  };

  const missingVars = Object.entries(requiredEnvVars)
    .filter(([key, value]) => !value && key !== 'NODE_ENV' && key !== 'PORT')
    .map(([key]) => key);

  if (missingVars.length > 0) {
    console.error('Missing required environment variables:', missingVars);
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }

  console.log('Environment validation passed');
  console.log('NODE_ENV:', requiredEnvVars.NODE_ENV);
  console.log('PORT:', requiredEnvVars.PORT);
  console.log('DATABASE_URL:', requiredEnvVars.DATABASE_URL ? '[SET]' : '[NOT SET]');
  
  return requiredEnvVars;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Validate environment variables
  try {
    validateEnvironment();
  } catch (error) {
    console.error('Environment validation failed:', error);
    throw error;
  }

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0'
    });
  });

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      api: 'ready',
      timestamp: new Date().toISOString()
    });
  });

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Site routes
  app.get('/api/sites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sites = await storage.getUserSites(userId);
      res.json(sites);
    } catch (error) {
      console.error("Error fetching sites:", error);
      res.status(500).json({ message: "Failed to fetch sites" });
    }
  });

  app.post('/api/sites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const siteData = insertSiteSchema.parse({ ...req.body, userId });
      const site = await storage.createSite(siteData);
      res.json(site);
    } catch (error) {
      console.error("Error creating site:", error);
      res.status(500).json({ message: "Failed to create site" });
    }
  });

  app.get('/api/sites/:id', isAuthenticated, async (req: any, res) => {
    try {
      const site = await storage.getSite(req.params.id);
      if (!site) {
        return res.status(404).json({ message: "Site not found" });
      }
      res.json(site);
    } catch (error) {
      console.error("Error fetching site:", error);
      res.status(500).json({ message: "Failed to fetch site" });
    }
  });

  app.patch('/api/sites/:id', isAuthenticated, async (req: any, res) => {
    try {
      const site = await storage.updateSite(req.params.id, req.body);
      res.json(site);
    } catch (error) {
      console.error("Error updating site:", error);
      res.status(500).json({ message: "Failed to update site" });
    }
  });

  app.delete('/api/sites/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteSite(req.params.id);
      res.json({ message: "Site deleted successfully" });
    } catch (error) {
      console.error("Error deleting site:", error);
      res.status(500).json({ message: "Failed to delete site" });
    }
  });

  // Simple AI generation route without complex services
  app.post('/api/ai/generate-site', isAuthenticated, async (req: any, res) => {
    try {
      const { businessDescription, sectorType } = req.body;
      const userId = req.user.claims.sub;

      // Simple site generation without complex AI services
      const siteData = {
        userId,
        name: `Site ${sectorType}`,
        sectorType,
        businessDescription,
        content: {
          title: `Site ${sectorType}`,
          description: businessDescription,
          sections: [
            {
              type: 'hero',
              title: `Bienvenue sur ${sectorType}`,
              subtitle: businessDescription,
              cta: 'En savoir plus'
            },
            {
              type: 'about',
              title: 'À propos',
              content: 'Votre contenu à propos sera ici.'
            },
            {
              type: 'contact',
              title: 'Contact',
              content: 'Contactez-nous pour plus d\'informations.'
            }
          ]
        },
        template: 'default'
      };

      const site = await storage.createSite(siteData);
      res.json(site);
    } catch (error) {
      console.error("Error generating site:", error);
      res.status(500).json({ message: "Failed to generate site" });
    }
  });

  // Blog posts routes
  app.get('/api/sites/:siteId/blog', async (req, res) => {
    try {
      const posts = await storage.getSiteBlogPosts(req.params.siteId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ message: "Failed to fetch blog posts" });
    }
  });

  app.post('/api/sites/:siteId/blog', isAuthenticated, async (req: any, res) => {
    try {
      const siteId = req.params.siteId;
      const postData = insertBlogPostSchema.parse({ ...req.body, siteId });
      const post = await storage.createBlogPost(postData);
      res.json(post);
    } catch (error) {
      console.error("Error creating blog post:", error);
      res.status(500).json({ message: "Failed to create blog post" });
    }
  });

  // Create HTTP server
  const server = createServer(app);
  return server;
}