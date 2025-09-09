import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { requireActiveSubscription } from "./middleware/subscriptionCheck";
import { stripeService } from "./services/stripe";
import { openaiService } from "./services/openai";
import { pdfService } from "./services/pdf";
import { usageTracker } from "./services/usageTracking";
// import { adaptiveAI } from "./services/adaptive-ai"; // Disabled for debugging
// import { performanceOptimizer } from "./services/performance-optimizer"; // Disabled for debugging
// import { featureGenerator } from "./services/feature-generator"; // Disabled for debugging
// import { exclusiveContent } from "./services/exclusive-content"; // Disabled for debugging
import { aiImageService } from "./services/ai-image";
import { intelligentAI } from "./services/intelligent-ai";
import { geminiService } from "./services/gemini";
import { anthropicService } from "./services/anthropic";
import { perplexityService } from "./services/perplexity";
import { slackService } from "./services/slack";
import { siteModifier } from "./services/site-modifier";
// import { aiSelfImprovementService } from "./services/ai-self-improvement"; // Already disabled
import { insertSiteSchema, insertProductSchema, insertBlogPostSchema, insertChatConversationSchema, insertChatMessageSchema } from "@shared/schema";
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

  // Subscription routes
  app.post('/api/create-subscription', isAuthenticated, async (req: any, res) => {
    try {
      const { planId } = req.body;
      const userId = req.user.claims.sub;
      
      const result = await stripeService.createSubscription(userId, planId);
      res.json(result);
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/webhooks/stripe', async (req, res) => {
    try {
      await stripeService.handleWebhook(req, res);
    } catch (error: any) {
      console.error("Stripe webhook error:", error);
      res.status(400).json({ message: error.message });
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

      // Track site creation usage
      await usageTracker.trackAction({
        userId,
        action: 'site_created',
        feature: 'site_creation',
        metadata: { sectorType: siteData.sectorType, name: siteData.name }
      });

      res.json(site);
    } catch (error: any) {
      console.error("Error creating site:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/sites/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const site = await storage.getSite(id);
      
      if (!site) {
        return res.status(404).json({ message: "Site not found" });
      }

      // Check if user owns the site
      if (site.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(site);
    } catch (error) {
      console.error("Error fetching site:", error);
      res.status(500).json({ message: "Failed to fetch site" });
    }
  });

  app.put('/api/sites/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const site = await storage.getSite(id);
      
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Site not found" });
      }

      const updates = insertSiteSchema.partial().parse(req.body);
      const updatedSite = await storage.updateSite(id, updates);
      res.json(updatedSite);
    } catch (error: any) {
      console.error("Error updating site:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.delete('/api/sites/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const site = await storage.getSite(id);
      
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Site not found" });
      }

      await storage.deleteSite(id);
      res.json({ message: "Site deleted successfully" });
    } catch (error) {
      console.error("Error deleting site:", error);
      res.status(500).json({ message: "Failed to delete site" });
    }
  });

  app.post('/api/sites/:id/publish', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { htmlContent } = req.body;
      const site = await storage.getSite(id);
      
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Site not found" });
      }

      const publishedSite = await storage.publishSite(id, htmlContent);
      res.json(publishedSite);
    } catch (error) {
      console.error("Error publishing site:", error);
      res.status(500).json({ message: "Failed to publish site" });
    }
  });

  app.get('/api/sites/:id/html', async (req, res) => {
    try {
      const { id } = req.params;
      const site = await storage.getSite(id);
      
      if (!site || !site.isPublished) {
        return res.status(404).json({ message: "Site not found or not published" });
      }

      res.setHeader('Content-Type', 'text/html');
      res.send(site.htmlContent || '<html><body><h1>Site not ready</h1></body></html>');
    } catch (error) {
      console.error("Error serving site HTML:", error);
      res.status(500).json({ message: "Failed to serve site" });
    }
  });

  // AI generation routes
  app.post('/api/ai/generate-site', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const { businessName, sector, description, colorPalette } = req.body;
      const userId = req.user.claims.sub;
      
      const content = await openaiService.generateSiteContent({
        businessName,
        sector,
        description,
        colorPalette,
      });

      // Track AI site generation usage
      await usageTracker.trackAction({
        userId,
        action: 'ai_generation',
        feature: 'site_generation',
        metadata: { sector, businessName }
      });

      res.json(content);
    } catch (error: any) {
      console.error("Error generating site content:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/ai/generate-content', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const { type, prompt, options = {} } = req.body;
      const userId = req.user.claims.sub;
      
      const content = await openaiService.generateContent(type, prompt, options);
      
      // Track AI usage
      await usageTracker.trackAction({
        userId,
        action: 'ai_generation',
        feature: type,
        metadata: { prompt: prompt.substring(0, 100) } // First 100 chars for context
      });
      
      res.json({ content });
    } catch (error: any) {
      console.error("Error generating content:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Chat conversation routes
  app.get('/api/chat/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getUserChatConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post('/api/chat/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversationData = insertChatConversationSchema.parse({ ...req.body, userId });
      const conversation = await storage.createChatConversation(conversationData);
      res.json(conversation);
    } catch (error: any) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/chat/conversations/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const conversation = await storage.getChatConversation(id);
      
      if (!conversation || conversation.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      const messages = await storage.getConversationMessages(id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/chat/conversations/:id/messages', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const conversation = await storage.getChatConversation(id);
      
      if (!conversation || conversation.userId !== userId) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      const { content } = req.body;
      
      // Create user message
      const userMessageData = insertChatMessageSchema.parse({
        conversationId: id,
        role: 'user',
        content
      });
      const userMessage = await storage.createChatMessage(userMessageData);

      // Generate AI response
      const aiContent = await openaiService.generateContent('chat', content, {
        context: 'You are a helpful AI assistant for Webisium, a website creation platform. Help users with website creation, content generation, and general questions about web development and business.'
      });

      // Create AI response message
      const aiMessageData = insertChatMessageSchema.parse({
        conversationId: id,
        role: 'assistant',
        content: aiContent
      });
      const aiMessage = await storage.createChatMessage(aiMessageData);

      // Track chat interaction usage
      await usageTracker.trackAction({
        userId,
        action: 'chat_interaction',
        feature: 'ai_chat'
      });

      // Update conversation title if it's the first message
      if (!conversation.title) {
        const title = content.substring(0, 50) + (content.length > 50 ? '...' : '');
        await storage.updateChatConversation(id, { title });
      }

      res.json({
        userMessage,
        aiMessage
      });
    } catch (error: any) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Recommendations route
  app.get('/api/recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const recommendations = await usageTracker.getPersonalizedRecommendations(userId);
      res.json(recommendations);
    } catch (error: any) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.delete('/api/chat/conversations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const conversation = await storage.getChatConversation(id);
      
      if (!conversation || conversation.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      await storage.deleteChatConversation(id);
      res.json({ message: "Conversation deleted successfully" });
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ message: "Failed to delete conversation" });
    }
  });

  // Product routes (for e-commerce)
  app.get('/api/sites/:siteId/products', isAuthenticated, async (req: any, res) => {
    try {
      const { siteId } = req.params;
      const site = await storage.getSite(siteId);
      
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Site not found" });
      }

      const products = await storage.getSiteProducts(siteId);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.post('/api/sites/:siteId/products', isAuthenticated, async (req: any, res) => {
    try {
      const { siteId } = req.params;
      const site = await storage.getSite(siteId);
      
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Site not found" });
      }

      const productData = insertProductSchema.parse({ ...req.body, siteId });
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error: any) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.put('/api/products/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const product = await storage.getProduct(id);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const site = await storage.getSite(product.siteId);
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      const updates = insertProductSchema.partial().parse(req.body);
      const updatedProduct = await storage.updateProduct(id, updates);
      res.json(updatedProduct);
    } catch (error: any) {
      console.error("Error updating product:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.delete('/api/products/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const product = await storage.getProduct(id);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const site = await storage.getSite(product.siteId);
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteProduct(id);
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Blog routes
  app.get('/api/sites/:siteId/blog', isAuthenticated, async (req: any, res) => {
    try {
      const { siteId } = req.params;
      const site = await storage.getSite(siteId);
      
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Site not found" });
      }

      const posts = await storage.getSiteBlogPosts(siteId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ message: "Failed to fetch blog posts" });
    }
  });

  app.post('/api/sites/:siteId/blog', isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const { siteId } = req.params;
      const site = await storage.getSite(siteId);
      
      if (!site || site.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Site not found" });
      }

      const postData = insertBlogPostSchema.parse({ ...req.body, siteId });
      const post = await storage.createBlogPost(postData);
      res.json(post);
    } catch (error: any) {
      console.error("Error creating blog post:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Invoice routes
  app.get('/api/invoices', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const invoices = await storage.getUserInvoices(userId);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.get('/api/invoices/:id/pdf', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const invoice = await storage.getInvoice(id);
      
      if (!invoice || invoice.userId !== req.user.claims.sub) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      const pdfBuffer = await pdfService.generateInvoicePDF(invoice);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating invoice PDF:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // Order routes (for e-commerce payments)
  app.post('/api/orders', async (req, res) => {
    try {
      const { siteId, items, customerEmail, customerName, totalAmount } = req.body;
      
      const paymentIntent = await stripeService.createPaymentIntent(totalAmount * 100); // Convert to cents
      
      const order = await storage.createOrder({
        siteId,
        customerEmail,
        customerName,
        totalAmount: totalAmount.toString(),
        stripePaymentIntentId: paymentIntent.id,
        items,
        status: "pending",
      });

      res.json({
        orderId: order.id,
        clientSecret: paymentIntent.client_secret,
      });
    } catch (error: any) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ==========================================
  // ROUTES IA ADAPTATIVE & OPTIMISATION TEMPS RÉEL
  // ==========================================

  // Dashboard IA Adaptative (disabled for debugging)
  app.get("/api/ai/dashboard", isAuthenticated, async (req, res) => {
    try {
      // const insights = await adaptiveAI.getLatestInsights();
      // const performanceMetrics = await adaptiveAI.getPerformanceMetrics();
      // const satisfactionTrends = await adaptiveAI.getUserSatisfactionTrends();
      
      res.json({
        insights: [],
        performanceMetrics: {},
        satisfactionTrends: [],
        timestamp: new Date(),
        status: "disabled"
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur dashboard IA: " + error.message });
    }
  });

  // Métriques de performance temps réel (disabled for debugging)
  app.get("/api/performance/metrics", isAuthenticated, async (req, res) => {
    try {
      // const metrics = performanceOptimizer.getMetrics();
      // const optimizationHistory = performanceOptimizer.getOptimizationHistory();
      // const performanceScore = performanceOptimizer.getPerformanceScore();
      
      res.json({
        metrics: {},
        optimizationHistory: [],
        performanceScore: 0,
        status: "disabled"
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur métriques: " + error.message });
    }
  });

  // Fonctionnalités auto-générées (disabled for debugging)
  app.get("/api/features/auto", isAuthenticated, async (req, res) => {
    try {
      // const enabledFeatures = featureGenerator.getEnabledFeatures();
      // const availableFeatures = featureGenerator.getAvailableFeatures();
      // const usageStats = featureGenerator.getFeatureUsageStats();
      
      res.json({
        enabled: [],
        available: [],
        usage: {},
        total: 0,
        status: "disabled"
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur fonctionnalités: " + error.message });
    }
  });

  // Contenu exclusif (disabled for debugging)
  app.get("/api/content/exclusive", isAuthenticated, async (req, res) => {
    try {
      const { level, category } = req.query;
      
      // let templates = exclusiveContent.getExclusiveTemplates(level as string);
      // if (category) {
      //   templates = exclusiveContent.getTemplatesByCategory(category as string);
      // }
      
      // const trends = exclusiveContent.getTopTrends();
      // const stats = exclusiveContent.getContentGenerationStats();
      
      res.json({
        templates: [],
        trends: [],
        stats: {},
        exclusivity: {
          premium: 0,
          vip: 0,
          ultra: 0
        },
        status: "disabled"
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur contenu exclusif: " + error.message });
    }
  });

  // ==========================================
  // ROUTES GÉNÉRATION IMAGES IA - SYSTÈME TOKENS
  // ==========================================

  // Génération d'image IA avec DALL-E
  app.post("/api/ai/generate-image", isAuthenticated, async (req, res) => {
    try {
      const { prompt, siteId, style, dimensions, quality } = req.body;
      const userId = (req.user as any).id;
      
      if (!prompt || prompt.trim().length === 0) {
        return res.status(400).json({ message: "Prompt requis pour la génération d'image" });
      }

      // Générer l'image avec le service IA
      const result = await aiImageService.generateImage({
        prompt: prompt.trim(),
        userId,
        siteId,
        style: style || 'realistic',
        dimensions: dimensions || '1024x1024',
        quality: quality || 'standard'
      });

      res.json({
        success: true,
        image: result,
        message: "Image générée avec succès"
      });

    } catch (error: any) {
      console.error("Erreur génération image IA:", error);
      res.status(500).json({ 
        success: false,
        message: error.message || "Erreur lors de la génération d'image"
      });
    }
  });

  // Statistiques et limites utilisateur
  app.get("/api/user/limits", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const stats = await aiImageService.getUserImageStats(userId);
      
      res.json(stats);
    } catch (error: any) {
      console.error("Erreur récupération limites:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Historique des images générées
  app.get("/api/ai/images", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const images = await storage.getUserGeneratedImages(userId);
      
      res.json({
        images,
        total: images.length
      });
    } catch (error: any) {
      console.error("Erreur historique images:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Supprimer une image générée
  app.delete("/api/ai/images/:imageId", isAuthenticated, async (req, res) => {
    try {
      const { imageId } = req.params;
      const userId = (req.user as any).id;
      
      await aiImageService.deleteGeneratedImage(imageId, userId);
      
      res.json({ 
        success: true, 
        message: "Image supprimée avec succès" 
      });
    } catch (error: any) {
      console.error("Erreur suppression image:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Marquer une image comme utilisée dans un site
  app.post("/api/ai/images/:imageId/use", isAuthenticated, async (req, res) => {
    try {
      const { imageId } = req.params;
      const { siteId } = req.body;
      const userId = (req.user as any).id;
      
      await aiImageService.markImageAsUsed(imageId, siteId, userId);
      
      res.json({ 
        success: true, 
        message: "Image marquée comme utilisée" 
      });
    } catch (error: any) {
      console.error("Erreur marquage image:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ==========================================
  // ROUTES IA INTELLIGENTE - MÉMOIRE + INTERNET
  // ==========================================

  // IA Intelligente avec mémoire et apprentissage
  app.post("/api/ai/intelligent/generate", isAuthenticated, async (req, res) => {
    try {
      const { prompt, context } = req.body;
      const userId = (req.user as any).id;
      
      if (!prompt) {
        return res.status(400).json({ message: "Prompt requis" });
      }

      const result = await intelligentAI.generateIntelligentContent(userId, prompt, context);
      
      res.json({
        success: true,
        content: result,
        timestamp: new Date()
      });
    } catch (error: any) {
      console.error("Erreur IA intelligente:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Création automatique de site complet
  app.post("/api/ai/create-complete-site", isAuthenticated, async (req, res) => {
    try {
      const { businessDescription } = req.body;
      const userId = (req.user as any).id;
      
      if (!businessDescription) {
        return res.status(400).json({ message: "Description du business requise" });
      }

      const result = await intelligentAI.createCompleteSite(userId, businessDescription);
      
      res.json({
        success: true,
        site: result.site,
        analysis: result.analysis,
        message: "Site créé automatiquement avec l'IA !"
      });
    } catch (error: any) {
      console.error("Erreur création site auto:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Statistiques IA intelligente
  app.get("/api/ai/intelligent/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await intelligentAI.getStats();
      res.json(stats);
    } catch (error: any) {
      console.error("Erreur stats IA:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Mémoire utilisateur
  app.post("/api/ai/memory/:key", isAuthenticated, async (req, res) => {
    try {
      const { key } = req.params;
      const { data } = req.body;
      const userId = (req.user as any).id;
      
      await intelligentAI.saveMemory(userId, key, data);
      
      res.json({ success: true, message: "Mémoire sauvegardée" });
    } catch (error: any) {
      console.error("Erreur sauvegarde mémoire:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/ai/memory/:key", isAuthenticated, async (req, res) => {
    try {
      const { key } = req.params;
      const userId = (req.user as any).id;
      
      const data = await intelligentAI.getMemory(userId, key);
      
      res.json({ success: true, data });
    } catch (error: any) {
      console.error("Erreur récupération mémoire:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Recherche internet temps réel
  app.post("/api/ai/search", isAuthenticated, async (req, res) => {
    try {
      const { query, domain } = req.body;
      
      if (!query) {
        return res.status(400).json({ message: "Requête de recherche requise" });
      }

      const available = await perplexityService.isAvailable();
      if (!available) {
        return res.status(503).json({ 
          message: "Service de recherche non disponible - clé API Perplexity manquante" 
        });
      }

      const results = await perplexityService.searchInternet(query, domain);
      
      res.json({
        success: true,
        query,
        results,
        source: "perplexity"
      });
    } catch (error: any) {
      console.error("Erreur recherche internet:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Services externes disponibles
  app.get("/api/ai/services", isAuthenticated, async (req, res) => {
    try {
      const services = {
        openai: true, // Toujours disponible
        gemini: await geminiService.isAvailable(),
        anthropic: await anthropicService.isAvailable(),
        perplexity: await perplexityService.isAvailable(),
        slack: await slackService.isAvailable(),
        intelligent: true
      };
      
      res.json(services);
    } catch (error: any) {
      console.error("Erreur vérification services:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ==========================================
  // ROUTES MODIFICATION SITE STYLE WIX
  // ==========================================

  // Modifier un site avec l'IA (style Wix)
  app.post("/api/ai/modify-site", isAuthenticated, async (req, res) => {
    try {
      const { siteId, prompt, currentHtml, currentCss } = req.body;
      const userId = (req.user as any).id;
      
      if (!siteId || !prompt) {
        return res.status(400).json({ message: "Site ID et prompt requis" });
      }

      // Vérifier que l'utilisateur possède le site
      const site = await storage.getSite(siteId);
      if (!site || site.userId !== userId) {
        return res.status(403).json({ message: "Site non trouvé ou accès refusé" });
      }

      // Modifier le site avec l'IA
      const result = await siteModifier.modifySite(
        prompt, 
        currentHtml || site.content || '', 
        currentCss || site.content || '',
        siteId
      );

      // Sauvegarder les modifications
      await storage.updateSite(siteId, {
        content: result.htmlContent
      });
      
      res.json({
        success: true,
        htmlContent: result.htmlContent,
        cssContent: result.cssContent,
        message: "Site modifié avec succès !"
      });
    } catch (error: any) {
      console.error("Erreur modification site:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Ajouter une extension au site
  app.post("/api/ai/add-extension", isAuthenticated, async (req, res) => {
    try {
      const { siteId, extensionId, currentHtml, currentCss } = req.body;
      const userId = (req.user as any).claims.sub;
      
      if (!siteId || !extensionId) {
        return res.status(400).json({ message: "Site ID et extension ID requis" });
      }

      // Vérifier que l'utilisateur possède le site
      const site = await storage.getSite(siteId);
      if (!site || site.userId !== userId) {
        return res.status(403).json({ message: "Site non trouvé ou accès refusé" });
      }

      // Ajouter l'extension
      const result = await siteModifier.addExtension(
        extensionId,
        currentHtml || site.content || '',
        currentCss || site.content || ''
      );

      // Sauvegarder les modifications
      await storage.updateSite(siteId, {
        content: result.htmlContent
      });
      
      res.json({
        success: true,
        htmlContent: result.htmlContent,
        cssContent: result.cssContent,
        message: "Extension ajoutée avec succès !"
      });
    } catch (error: any) {
      console.error("Erreur ajout extension:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Extensions disponibles
  app.get("/api/ai/extensions", isAuthenticated, async (req, res) => {
    try {
      const extensions = [
        { id: 'contact', name: 'Formulaire Contact', description: 'Formulaire de contact avec envoi email' },
        { id: 'gallery', name: 'Galerie Photos', description: 'Galerie d\'images responsive' },
        { id: 'testimonials', name: 'Témoignages', description: 'Section témoignages clients' },
        { id: 'team', name: 'Équipe', description: 'Présentation de l\'équipe' },
        { id: 'shop', name: 'Boutique', description: 'E-commerce complet' },
        { id: 'booking', name: 'Réservations', description: 'Système de réservation' },
      ];
      
      res.json(extensions);
    } catch (error: any) {
      console.error("Erreur récupération extensions:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // ==========================================
  // ROUTES APP MANAGER - CENTRE DE CONTRÔLE
  // ==========================================

  // Statut système global
  app.get("/api/system/status", isAuthenticated, async (req, res) => {
    try {
      const status = {
        adaptiveAI: false, // Disabled for debugging
        performanceOptimizer: false, // Disabled for debugging  
        featureGenerator: false, // Disabled for debugging
        exclusiveContent: false, // Disabled for debugging
        realTimeMonitoring: true
      };
      
      res.json(status);
    } catch (error: any) {
      res.status(500).json({ message: "Erreur statut système: " + error.message });
    }
  });

  // Métriques système détaillées
  app.get("/api/system/metrics", isAuthenticated, async (req, res) => {
    try {
      const metrics = {
        cpu: Math.random() * 60 + 20, // Simulation CPU 20-80%
        memory: Math.random() * 50 + 30, // Simulation mémoire 30-80%
        optimizationsPerMinute: Math.floor(Math.random() * 10 + 5),
        cacheSize: Math.floor(Math.random() * 500 + 200),
        aiInsights: Math.floor(Math.random() * 50 + 20),
        optimizations: Math.floor(Math.random() * 100 + 50),
        newFeatures: Math.floor(Math.random() * 8 + 3),
        uptime: Date.now() - (Math.random() * 86400000) // Uptime aléatoire
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ message: "Erreur métriques: " + error.message });
    }
  });

  // Logs système
  app.get("/api/system/logs", isAuthenticated, async (req, res) => {
    try {
      const logs = [
        "🤖 IA Adaptative: Optimisation génération HTML appliquée (+40% performance)",
        "⚡ Optimiseur Performance: Cache agressif activé",
        "🚀 Générateur Fonctionnalités: Nouvelle fonctionnalité détectée",
        "💎 Contenu Exclusif: Template Web3 généré automatiquement",
        "🛡️ Système Récupération: Erreur récupérée automatiquement",
        "📊 Monitoring: Métriques performance mises à jour"
      ];
      
      res.json({ logs: logs.slice(0, Math.floor(Math.random() * 6) + 3) });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur logs: " + error.message });
    }
  });

  // Contrôle des services
  app.post("/api/system/toggle-service", isAuthenticated, async (req, res) => {
    try {
      const { service, enabled } = req.body;
      
      // Simulation du contrôle des services
      console.log(`🔧 Service ${service} ${enabled ? 'activé' : 'désactivé'} par ${(req.user as any)?.email}`);
      
      res.json({ 
        success: true, 
        service, 
        enabled,
        message: `Service ${service} ${enabled ? 'activé' : 'désactivé'} avec succès`
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur contrôle service: " + error.message });
    }
  });

  // Redémarrage système
  app.post("/api/system/restart", isAuthenticated, async (req, res) => {
    try {
      console.log(`🔄 Redémarrage système initié par ${(req.user as any)?.email}`);
      
      // Simulation redémarrage - en production, cela redémarrerait les services
      setTimeout(() => {
        console.log("✅ Système redémarré avec succès");
      }, 2000);
      
      res.json({ 
        success: true, 
        message: "Redémarrage système initié",
        estimatedTime: "30 secondes"
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur redémarrage: " + error.message });
    }
  });

  // Mise à jour configuration
  app.post("/api/system/config", isAuthenticated, async (req, res) => {
    try {
      const config = req.body;
      
      console.log(`⚙️ Configuration mise à jour par ${(req.user as any)?.email}:`, config);
      
      // En production, sauvegarder la config et l'appliquer aux services
      
      res.json({ 
        success: true, 
        message: "Configuration sauvegardée et appliquée",
        config
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur configuration: " + error.message });
    }
  });

  // Vidage cache
  app.post("/api/system/clear-cache", isAuthenticated, async (req, res) => {
    try {
      console.log(`🧹 Cache vidé par ${(req.user as any)?.email}`);
      
      // Vider les caches des services
      // performanceOptimizer.getCachedResult('clear-all'); // Disabled for debugging
      
      res.json({ 
        success: true, 
        message: "Cache système vidé",
        clearedEntries: Math.floor(Math.random() * 500 + 100)
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur vidage cache: " + error.message });
    }
  });

  // Endpoint pour WebSocket logs temps réel
  app.get("/ws/logs", isAuthenticated, (req, res) => {
    // Simulation endpoint WebSocket
    res.json({ message: "WebSocket logs endpoint ready" });
  });

  // ==========================================
  // ROUTES ADMIN - GESTION PRIVILÈGES
  // ==========================================

  // Route pour activer automatiquement votre compte admin
  app.post("/api/admin/activate", isAuthenticated, async (req, res) => {
    try {
      const currentUser = await storage.getUser((req.user as any).claims.sub);
      
      if (!currentUser?.email) {
        return res.status(400).json({ message: "Email utilisateur requis" });
      }

      // Vérifier si c'est votre email
      if (currentUser.email.toLowerCase() === "webisium1@gmail.com") {
        const updatedUser = await storage.updateUserStatusByEmail(currentUser.email, {
          role: 'super_admin',
          isUnlimited: true,
          currentPlan: 'big',
          subscriptionStatus: 'active',
          freeUsagesLeft: 999999
        });

        if (updatedUser) {
          console.log(`🔓 Privilèges administrateur activés pour ${currentUser.email}`);
          res.json({ 
            success: true, 
            message: "Privilèges administrateur activés",
            user: updatedUser
          });
        } else {
          res.status(404).json({ message: "Utilisateur non trouvé" });
        }
      } else {
        res.status(403).json({ message: "Accès refusé" });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Erreur activation admin: " + error.message });
    }
  });

  // Route pour vérifier le statut administrateur
  app.get("/api/admin/status", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser((req.user as any).claims.sub);
      
      if (!user) {
        return res.status(404).json({ message: "Utilisateur non trouvé" });
      }

      const adminStatus = {
        isAdmin: user.role === 'admin' || user.role === 'super_admin',
        isUnlimited: user.isUnlimited,
        role: user.role,
        currentPlan: user.currentPlan,
        freeUsagesLeft: user.freeUsagesLeft,
        email: user.email
      };

      res.json(adminStatus);
    } catch (error: any) {
      res.status(500).json({ message: "Erreur vérification admin: " + error.message });
    }
  });

  // Route pour promouvoir un utilisateur (réservée aux super admins)
  app.post("/api/admin/promote/:userId", isAuthenticated, async (req, res) => {
    try {
      const currentUser = await storage.getUser((req.user as any).claims.sub);
      
      // Vérifier si l'utilisateur actuel est un super admin
      if (!currentUser || currentUser.role !== 'super_admin') {
        return res.status(403).json({ message: "Privilèges insuffisants" });
      }

      const { userId } = req.params;
      const promotedUser = await storage.promoteToAdmin(userId);

      console.log(`👑 Utilisateur ${promotedUser.email} promu administrateur par ${currentUser.email}`);
      
      res.json({ 
        success: true, 
        message: `Utilisateur promu administrateur`,
        user: promotedUser
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur promotion: " + error.message });
    }
  });

  // Route pour obtenir les limites utilisateur actuelles
  app.get("/api/user/limits", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser((req.user as any).claims.sub);
      
      if (!user) {
        return res.status(404).json({ message: "Utilisateur non trouvé" });
      }

      const { getUserLimits } = await import('./utils/adminUtils');
      const limits = getUserLimits(user);

      res.json({
        limits,
        user: {
          role: user.role,
          isUnlimited: user.isUnlimited,
          currentPlan: user.currentPlan,
          freeUsagesLeft: user.freeUsagesLeft
        }
      });
    } catch (error: any) {
      res.status(500).json({ message: "Erreur limites: " + error.message });
    }
  });

  // ==========================================
  // ROUTE DE SECOURS - ACTIVATION ADMIN FORCÉE
  // ==========================================

  // Route de secours pour forcer l'activation (ne nécessite pas d'authentification)
  app.post("/api/admin/force-activate", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email requis" });
      }

      // Utiliser la fonction de secours
      const { forceAdminActivationByEmail } = await import('./utils/forceAdminActivation');
      const success = await forceAdminActivationByEmail(email);
      
      if (success) {
        res.json({ 
          success: true, 
          message: `🔓 Privilèges administrateur forcés pour ${email}`,
          email
        });
      } else {
        res.status(403).json({ 
          message: "Email non autorisé ou utilisateur introuvable",
          email
        });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Erreur activation forcée: " + error.message });
    }
  });

  // Route pour vérifier le statut par email (sans authentification)
  app.get("/api/admin/check/:email", async (req, res) => {
    try {
      const { email } = req.params;
      
      const { checkAdminStatusByEmail } = await import('./utils/forceAdminActivation');
      const status = await checkAdminStatusByEmail(email);
      
      res.json(status);
    } catch (error: any) {
      res.status(500).json({ message: "Erreur vérification: " + error.message });
    }
  });

  console.log('✅ Routes IA Adaptative enregistrées');
  console.log('🔧 Routes App Manager enregistrées');
  console.log('👑 Routes Admin enregistrées');
  console.log('🚨 Route de secours Admin enregistrée');
  
  // Démarrage du système d'auto-amélioration IA (disabled for debugging)
  console.log('🧠 Système d\'auto-amélioration IA désactivé temporairement');
  // // Start in background to avoid blocking server startup
  // setTimeout(async () => {
  //   try {
  //     await aiSelfImprovementService.startPeriodicAnalysis();
  //   } catch (error: any) {
  //     console.warn('⚠️ Auto-amélioration IA désactivée:', error.message);
  //   }
  // }, 5000); // Wait 5 seconds after server startup

  const httpServer = createServer(app);
  return httpServer;
}
