import {
  users,
  sites,
  products,
  orders,
  invoices,
  blogPosts,
  chatConversations,
  chatMessages,
  generatedImages,
  type User,
  type UpsertUser,
  type Site,
  type InsertSite,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type Invoice,
  type InsertInvoice,
  type BlogPost,
  type InsertBlogPost,
  type ChatConversation,
  type InsertChatConversation,
  type ChatMessage,
  type InsertChatMessage,
  type GeneratedImage,
  type InsertGeneratedImage,
} from "@shared/schema";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import { ADMIN_EMAILS, isAdmin } from "./utils/adminUtils";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT: these are mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User>;
  updateUserSubscription(userId: string, plan: string, status: string): Promise<User>;

  // Site operations
  createSite(site: InsertSite): Promise<Site>;
  getSite(id: string): Promise<Site | undefined>;
  getUserSites(userId: string): Promise<Site[]>;
  updateSite(id: string, updates: Partial<InsertSite>): Promise<Site>;
  deleteSite(id: string): Promise<void>;
  publishSite(id: string, htmlContent: string): Promise<Site>;

  // Product operations
  createProduct(product: InsertProduct): Promise<Product>;
  getProduct(id: string): Promise<Product | undefined>;
  getSiteProducts(siteId: string): Promise<Product[]>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
  getSiteOrders(siteId: string): Promise<Order[]>;
  updateOrderStatus(id: string, status: string): Promise<Order>;

  // Invoice operations
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  getUserInvoices(userId: string): Promise<Invoice[]>;
  updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice>;

  // Blog operations
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  getBlogPost(id: string): Promise<BlogPost | undefined>;
  getSiteBlogPosts(siteId: string): Promise<BlogPost[]>;
  updateBlogPost(id: string, updates: Partial<InsertBlogPost>): Promise<BlogPost>;
  deleteBlogPost(id: string): Promise<void>;
  publishBlogPost(id: string): Promise<BlogPost>;

  // Chat operations
  createChatConversation(conversation: InsertChatConversation): Promise<ChatConversation>;
  getChatConversation(id: string): Promise<ChatConversation | undefined>;
  getUserChatConversations(userId: string): Promise<ChatConversation[]>;
  updateChatConversation(id: string, updates: Partial<InsertChatConversation>): Promise<ChatConversation>;
  deleteChatConversation(id: string): Promise<void>;
  
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessage(id: string): Promise<ChatMessage | undefined>;
  getConversationMessages(conversationId: string): Promise<ChatMessage[]>;
  deleteChatMessage(id: string): Promise<void>;

  // Generated Images operations for AI Image Generation
  saveGeneratedImage(image: InsertGeneratedImage): Promise<GeneratedImage>;
  getGeneratedImageById(id: string): Promise<GeneratedImage | undefined>;
  getUserGeneratedImages(userId: string): Promise<GeneratedImage[]>;
  updateGeneratedImage(id: string, updates: Partial<InsertGeneratedImage>): Promise<GeneratedImage>;
  deleteGeneratedImage(id: string): Promise<void>;

  // User token management for AI Image Generation
  incrementUserImageTokens(userId: string, amount: number): Promise<User>;
  resetUserImageTokens(userId: string): Promise<User>;
  updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const userId = userData.id;
    if (!userId) {
      throw new Error("User ID is required");
    }
    
    const existingUser = await this.getUser(userId);
    
    // Vérifier si c'est un email administrateur et appliquer les privilèges
    if (userData.email && ADMIN_EMAILS.includes(userData.email.toLowerCase())) {
      userData = {
        ...userData,
        role: 'super_admin',
        isUnlimited: true,
        currentPlan: 'big', // Plan maximum pour les admins
        subscriptionStatus: 'active',
        freeUsagesLeft: 999999, // Usages illimités
      };
    }
    
    if (existingUser) {
      const [updatedUser] = await db
        .update(users)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(users.id, userId))
        .returning();
      return updatedUser;
    }

    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  // Nouvelle fonction pour promouvoir un utilisateur en administrateur
  async promoteToAdmin(userId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        role: 'super_admin',
        isUnlimited: true,
        currentPlan: 'big',
        subscriptionStatus: 'active',
        freeUsagesLeft: 999999,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }
    
    return user;
  }

  // Fonction pour mettre à jour le statut d'un utilisateur par email
  async updateUserStatusByEmail(email: string, updates: Partial<User>): Promise<User | null> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.email, email))
      .returning();
    
    return user || null;
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const updateData: any = { 
      stripeCustomerId, 
      updatedAt: new Date() 
    };
    if (stripeSubscriptionId) {
      updateData.stripeSubscriptionId = stripeSubscriptionId;
    }

    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();
    
    if (!user) throw new Error("User not found");
    return user;
  }

  async updateUserSubscription(userId: string, plan: string, status: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        currentPlan: plan, 
        subscriptionStatus: status, 
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (!user) throw new Error("User not found");
    return user;
  }

  async decrementFreeUsage(userId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        freeUsagesLeft: sql`GREATEST(0, COALESCE(${users.freeUsagesLeft}, 3) - 1)`,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (!user) throw new Error("User not found");
    return user;
  }

  async trackUserAction(userId: string, action: string, feature?: string): Promise<User> {
    const updateFields: any = { 
      lastActiveAt: new Date(),
      updatedAt: new Date() 
    };

    // Increment specific counters based on action
    switch (action) {
      case 'ai_generation':
        updateFields.aiGenerationsUsed = sql`COALESCE(${users.aiGenerationsUsed}, 0) + 1`;
        break;
      case 'site_created':
        updateFields.sitesCreated = sql`COALESCE(${users.sitesCreated}, 0) + 1`;
        break;
      case 'page_created':
        updateFields.pagesCreated = sql`COALESCE(${users.pagesCreated}, 0) + 1`;
        break;
      case 'blog_post_created':
        updateFields.blogPostsCreated = sql`COALESCE(${users.blogPostsCreated}, 0) + 1`;
        break;
      case 'product_created':
        updateFields.productsCreated = sql`COALESCE(${users.productsCreated}, 0) + 1`;
        break;
      case 'chat_interaction':
        updateFields.chatInteractions = sql`COALESCE(${users.chatInteractions}, 0) + 1`;
        break;
    }

    // Add feature to featuresUsed array if provided
    if (feature) {
      updateFields.featuresUsed = sql`COALESCE(${users.featuresUsed}, ARRAY[]::text[]) || ARRAY[${feature}]`;
    }

    const [user] = await db
      .update(users)
      .set(updateFields)
      .where(eq(users.id, userId))
      .returning();
    
    if (!user) throw new Error("User not found");
    return user;
  }

  // Site operations
  async createSite(siteData: InsertSite): Promise<Site> {
    const [site] = await db
      .insert(sites)
      .values(siteData)
      .returning();
    return site;
  }

  async getSite(id: string): Promise<Site | undefined> {
    const [site] = await db.select().from(sites).where(eq(sites.id, id));
    return site || undefined;
  }

  async getUserSites(userId: string): Promise<Site[]> {
    return await db.select().from(sites).where(eq(sites.userId, userId));
  }

  async updateSite(id: string, updates: Partial<InsertSite>): Promise<Site> {
    const [site] = await db
      .update(sites)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sites.id, id))
      .returning();
    
    if (!site) throw new Error("Site not found");
    return site;
  }

  async deleteSite(id: string): Promise<void> {
    await db.delete(sites).where(eq(sites.id, id));
  }

  async publishSite(id: string, htmlContent: string): Promise<Site> {
    const [site] = await db
      .update(sites)
      .set({ 
        htmlContent, 
        isPublished: true, 
        updatedAt: new Date() 
      })
      .where(eq(sites.id, id))
      .returning();
    
    if (!site) throw new Error("Site not found");
    return site;
  }

  // Product operations
  async createProduct(productData: InsertProduct): Promise<Product> {
    const [product] = await db
      .insert(products)
      .values(productData)
      .returning();
    return product;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getSiteProducts(siteId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.siteId, siteId));
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db
      .update(products)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    
    if (!product) throw new Error("Product not found");
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Order operations
  async createOrder(orderData: InsertOrder): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(orderData)
      .returning();
    return order;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getSiteOrders(siteId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.siteId, siteId));
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    
    if (!order) throw new Error("Order not found");
    return order;
  }

  // Invoice operations
  async createInvoice(invoiceData: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db
      .insert(invoices)
      .values(invoiceData)
      .returning();
    return invoice;
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice || undefined;
  }

  async getUserInvoices(userId: string): Promise<Invoice[]> {
    return await db.select().from(invoices).where(eq(invoices.userId, userId));
  }

  async updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const [invoice] = await db
      .update(invoices)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    
    if (!invoice) throw new Error("Invoice not found");
    return invoice;
  }

  // Blog operations
  async createBlogPost(postData: InsertBlogPost): Promise<BlogPost> {
    const [post] = await db
      .insert(blogPosts)
      .values(postData)
      .returning();
    return post;
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return post || undefined;
  }

  async getSiteBlogPosts(siteId: string): Promise<BlogPost[]> {
    return await db.select().from(blogPosts).where(eq(blogPosts.siteId, siteId));
  }

  async updateBlogPost(id: string, updates: Partial<InsertBlogPost>): Promise<BlogPost> {
    const [post] = await db
      .update(blogPosts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(blogPosts.id, id))
      .returning();
    
    if (!post) throw new Error("Blog post not found");
    return post;
  }

  async deleteBlogPost(id: string): Promise<void> {
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
  }

  async publishBlogPost(id: string): Promise<BlogPost> {
    const [post] = await db
      .update(blogPosts)
      .set({ 
        isPublished: true, 
        publishedAt: new Date(), 
        updatedAt: new Date() 
      })
      .where(eq(blogPosts.id, id))
      .returning();
    
    if (!post) throw new Error("Blog post not found");
    return post;
  }

  // Chat operations
  async createChatConversation(conversationData: InsertChatConversation): Promise<ChatConversation> {
    const [conversation] = await db
      .insert(chatConversations)
      .values(conversationData)
      .returning();
    return conversation;
  }

  async getChatConversation(id: string): Promise<ChatConversation | undefined> {
    const [conversation] = await db.select().from(chatConversations).where(eq(chatConversations.id, id));
    return conversation || undefined;
  }

  async getUserChatConversations(userId: string): Promise<ChatConversation[]> {
    return await db.select().from(chatConversations).where(eq(chatConversations.userId, userId));
  }

  async updateChatConversation(id: string, updates: Partial<InsertChatConversation>): Promise<ChatConversation> {
    const [conversation] = await db
      .update(chatConversations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(chatConversations.id, id))
      .returning();
    
    if (!conversation) throw new Error("Chat conversation not found");
    return conversation;
  }

  async deleteChatConversation(id: string): Promise<void> {
    await db.delete(chatConversations).where(eq(chatConversations.id, id));
  }

  async createChatMessage(messageData: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db
      .insert(chatMessages)
      .values(messageData)
      .returning();
    return message;
  }

  async getChatMessage(id: string): Promise<ChatMessage | undefined> {
    const [message] = await db.select().from(chatMessages).where(eq(chatMessages.id, id));
    return message || undefined;
  }

  async getConversationMessages(conversationId: string): Promise<ChatMessage[]> {
    return await db.select().from(chatMessages).where(eq(chatMessages.conversationId, conversationId));
  }

  async deleteChatMessage(id: string): Promise<void> {
    await db.delete(chatMessages).where(eq(chatMessages.id, id));
  }

  // Generated Images operations for AI Image Generation
  async saveGeneratedImage(image: InsertGeneratedImage): Promise<GeneratedImage> {
    const [generatedImage] = await db
      .insert(generatedImages)
      .values(image)
      .returning();
    return generatedImage;
  }

  async getGeneratedImageById(id: string): Promise<GeneratedImage | undefined> {
    const [image] = await db
      .select()
      .from(generatedImages)
      .where(eq(generatedImages.id, id));
    return image || undefined;
  }

  async getUserGeneratedImages(userId: string): Promise<GeneratedImage[]> {
    return await db
      .select()
      .from(generatedImages)
      .where(eq(generatedImages.userId, userId))
      .orderBy(sql`${generatedImages.createdAt} DESC`);
  }

  async updateGeneratedImage(id: string, updates: Partial<InsertGeneratedImage>): Promise<GeneratedImage> {
    const [updatedImage] = await db
      .update(generatedImages)
      .set(updates)
      .where(eq(generatedImages.id, id))
      .returning();
    return updatedImage;
  }

  async deleteGeneratedImage(id: string): Promise<void> {
    await db.delete(generatedImages).where(eq(generatedImages.id, id));
  }

  // User token management for AI Image Generation
  async incrementUserImageTokens(userId: string, amount: number): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        imageTokensUsed: sql`COALESCE(${users.imageTokensUsed}, 0) + ${amount}`,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async resetUserImageTokens(userId: string): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        imageTokensUsed: 0,
        lastImageTokenReset: new Date(),
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        stripeCustomerId,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }
}

export const storage = new DatabaseStorage();
