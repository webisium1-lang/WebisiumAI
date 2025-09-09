import {
  users,
  sites,
  products,
  productVariants,
  orders,
  orderItems,
  invoices,
  blogPosts,
  blogComments,
  chatConversations,
  chatMessages,
  generatedImages,
  templates,
  themes,
  sitePages,
  mediaFiles,
  siteAnalytics,
  pageViews,
  notifications,
  activityLogs,
  extensions,
  siteExtensions,
  apiKeys,
  webhooks,
  type User,
  type UpsertUser,
  type Site,
  type InsertSite,
  type Product,
  type InsertProduct,
  type ProductVariant,
  type InsertProductVariant,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Invoice,
  type InsertInvoice,
  type BlogPost,
  type InsertBlogPost,
  type BlogComment,
  type InsertBlogComment,
  type ChatConversation,
  type InsertChatConversation,
  type ChatMessage,
  type InsertChatMessage,
  type GeneratedImage,
  type InsertGeneratedImage,
  type Template,
  type InsertTemplate,
  type Theme,
  type InsertTheme,
  type SitePage,
  type InsertSitePage,
  type MediaFile,
  type InsertMediaFile,
  type SiteAnalytics,
  type InsertSiteAnalytics,
  type PageView,
  type InsertPageView,
  type Notification,
  type InsertNotification,
  type ActivityLog,
  type InsertActivityLog,
  type Extension,
  type InsertExtension,
  type SiteExtension,
  type InsertSiteExtension,
  type ApiKey,
  type InsertApiKey,
  type Webhook,
  type InsertWebhook,
} from "@shared/schema";
import { db } from "./db";
import { eq, sql, desc, asc, and, or, like, count } from "drizzle-orm";

// Interface complète pour toutes les opérations de stockage
export interface IStorage {
  // ========================================
  // USER OPERATIONS (MANDATORY for Replit Auth)
  // ========================================
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User>;
  updateUserSubscription(userId: string, plan: string, status: string): Promise<User>;
  incrementUserImageTokens(userId: string, amount: number): Promise<User>;
  resetUserImageTokens(userId: string): Promise<User>;

  // ========================================
  // SITE OPERATIONS
  // ========================================
  createSite(site: InsertSite): Promise<Site>;
  getSite(id: string): Promise<Site | undefined>;
  getUserSites(userId: string): Promise<Site[]>;
  updateSite(id: string, updates: Partial<InsertSite>): Promise<Site>;
  deleteSite(id: string): Promise<void>;
  publishSite(id: string, htmlContent: string): Promise<Site>;
  getSiteByDomain(domain: string): Promise<Site | undefined>;

  // ========================================
  // TEMPLATE OPERATIONS
  // ========================================
  createTemplate(template: InsertTemplate): Promise<Template>;
  getTemplate(id: string): Promise<Template | undefined>;
  getAllTemplates(): Promise<Template[]>;
  getTemplatesByCategory(category: string): Promise<Template[]>;
  updateTemplate(id: string, updates: Partial<InsertTemplate>): Promise<Template>;
  deleteTemplate(id: string): Promise<void>;

  // ========================================
  // THEME OPERATIONS
  // ========================================
  createTheme(theme: InsertTheme): Promise<Theme>;
  getTheme(id: string): Promise<Theme | undefined>;
  getAllThemes(): Promise<Theme[]>;
  updateTheme(id: string, updates: Partial<InsertTheme>): Promise<Theme>;
  deleteTheme(id: string): Promise<void>;

  // ========================================
  // SITE PAGES OPERATIONS
  // ========================================
  createSitePage(page: InsertSitePage): Promise<SitePage>;
  getSitePage(id: string): Promise<SitePage | undefined>;
  getSitePages(siteId: string): Promise<SitePage[]>;
  getSitePageBySlug(siteId: string, slug: string): Promise<SitePage | undefined>;
  updateSitePage(id: string, updates: Partial<InsertSitePage>): Promise<SitePage>;
  deleteSitePage(id: string): Promise<void>;

  // ========================================
  // MEDIA FILES OPERATIONS
  // ========================================
  createMediaFile(file: InsertMediaFile): Promise<MediaFile>;
  getMediaFile(id: string): Promise<MediaFile | undefined>;
  getUserMediaFiles(userId: string): Promise<MediaFile[]>;
  getSiteMediaFiles(siteId: string): Promise<MediaFile[]>;
  updateMediaFile(id: string, updates: Partial<InsertMediaFile>): Promise<MediaFile>;
  deleteMediaFile(id: string): Promise<void>;

  // ========================================
  // PRODUCT OPERATIONS
  // ========================================
  createProduct(product: InsertProduct): Promise<Product>;
  getProduct(id: string): Promise<Product | undefined>;
  getSiteProducts(siteId: string): Promise<Product[]>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  // Product Variants
  createProductVariant(variant: InsertProductVariant): Promise<ProductVariant>;
  getProductVariant(id: string): Promise<ProductVariant | undefined>;
  getProductVariants(productId: string): Promise<ProductVariant[]>;
  updateProductVariant(id: string, updates: Partial<InsertProductVariant>): Promise<ProductVariant>;
  deleteProductVariant(id: string): Promise<void>;

  // ========================================
  // ORDER OPERATIONS
  // ========================================
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
  getSiteOrders(siteId: string): Promise<Order[]>;
  updateOrderStatus(id: string, status: string): Promise<Order>;
  updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order>;

  // Order Items
  createOrderItem(item: InsertOrderItem): Promise<OrderItem>;
  getOrderItems(orderId: string): Promise<OrderItem[]>;

  // ========================================
  // INVOICE OPERATIONS
  // ========================================
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  getUserInvoices(userId: string): Promise<Invoice[]>;
  updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice>;

  // ========================================
  // BLOG OPERATIONS
  // ========================================
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  getBlogPost(id: string): Promise<BlogPost | undefined>;
  getSiteBlogPosts(siteId: string): Promise<BlogPost[]>;
  getBlogPostBySlug(siteId: string, slug: string): Promise<BlogPost | undefined>;
  updateBlogPost(id: string, updates: Partial<InsertBlogPost>): Promise<BlogPost>;
  deleteBlogPost(id: string): Promise<void>;
  publishBlogPost(id: string): Promise<BlogPost>;

  // Blog Comments
  createBlogComment(comment: InsertBlogComment): Promise<BlogComment>;
  getBlogComment(id: string): Promise<BlogComment | undefined>;
  getBlogComments(blogPostId: string): Promise<BlogComment[]>;
  updateBlogComment(id: string, updates: Partial<InsertBlogComment>): Promise<BlogComment>;
  deleteBlogComment(id: string): Promise<void>;

  // ========================================
  // CHAT OPERATIONS
  // ========================================
  createChatConversation(conversation: InsertChatConversation): Promise<ChatConversation>;
  getChatConversation(id: string): Promise<ChatConversation | undefined>;
  getUserChatConversations(userId: string): Promise<ChatConversation[]>;
  updateChatConversation(id: string, updates: Partial<InsertChatConversation>): Promise<ChatConversation>;
  deleteChatConversation(id: string): Promise<void>;
  
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessage(id: string): Promise<ChatMessage | undefined>;
  getConversationMessages(conversationId: string): Promise<ChatMessage[]>;
  deleteChatMessage(id: string): Promise<void>;

  // ========================================
  // AI IMAGE OPERATIONS
  // ========================================
  saveGeneratedImage(image: InsertGeneratedImage): Promise<GeneratedImage>;
  getGeneratedImageById(id: string): Promise<GeneratedImage | undefined>;
  getUserGeneratedImages(userId: string): Promise<GeneratedImage[]>;
  updateGeneratedImage(id: string, updates: Partial<InsertGeneratedImage>): Promise<GeneratedImage>;
  deleteGeneratedImage(id: string): Promise<void>;

  // ========================================
  // ANALYTICS OPERATIONS
  // ========================================
  createSiteAnalytics(analytics: InsertSiteAnalytics): Promise<SiteAnalytics>;
  getSiteAnalytics(siteId: string, date: Date): Promise<SiteAnalytics | undefined>;
  getSiteAnalyticsRange(siteId: string, startDate: Date, endDate: Date): Promise<SiteAnalytics[]>;
  
  createPageView(view: InsertPageView): Promise<PageView>;
  getSitePageViews(siteId: string): Promise<PageView[]>;
  getPageViewsCount(siteId: string, startDate?: Date, endDate?: Date): Promise<number>;

  // ========================================
  // NOTIFICATION OPERATIONS
  // ========================================
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<Notification>;
  deleteNotification(id: string): Promise<void>;

  // ========================================
  // ACTIVITY LOG OPERATIONS
  // ========================================
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getUserActivityLogs(userId: string): Promise<ActivityLog[]>;
  getSiteActivityLogs(siteId: string): Promise<ActivityLog[]>;

  // ========================================
  // EXTENSION OPERATIONS
  // ========================================
  createExtension(extension: InsertExtension): Promise<Extension>;
  getExtension(id: string): Promise<Extension | undefined>;
  getAllExtensions(): Promise<Extension[]>;
  getExtensionsByCategory(category: string): Promise<Extension[]>;
  updateExtension(id: string, updates: Partial<InsertExtension>): Promise<Extension>;
  deleteExtension(id: string): Promise<void>;

  // Site Extensions
  installSiteExtension(siteExtension: InsertSiteExtension): Promise<SiteExtension>;
  getSiteExtensions(siteId: string): Promise<SiteExtension[]>;
  updateSiteExtension(id: string, updates: Partial<InsertSiteExtension>): Promise<SiteExtension>;
  uninstallSiteExtension(id: string): Promise<void>;

  // ========================================
  // API OPERATIONS
  // ========================================
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  getUserApiKeys(userId: string): Promise<ApiKey[]>;
  getApiKeyByHash(keyHash: string): Promise<ApiKey | undefined>;
  updateApiKey(id: string, updates: Partial<InsertApiKey>): Promise<ApiKey>;
  deleteApiKey(id: string): Promise<void>;

  createWebhook(webhook: InsertWebhook): Promise<Webhook>;
  getUserWebhooks(userId: string): Promise<Webhook[]>;
  getSiteWebhooks(siteId: string): Promise<Webhook[]>;
  updateWebhook(id: string, updates: Partial<InsertWebhook>): Promise<Webhook>;
  deleteWebhook(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // ========================================
  // USER OPERATIONS
  // ========================================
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
    
    if (existingUser) {
      const [updatedUser] = await db
        .update(users)
        .set({ ...userData, updatedAt: new Date() })
        .where(eq(users.id, userId))
        .returning();
      return updatedUser;
    } else {
      const [newUser] = await db
        .insert(users)
        .values(userData)
        .returning();
      return newUser;
    }
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const updates: Partial<UpsertUser> = {
      stripeCustomerId,
      updatedAt: new Date(),
    };
    
    if (stripeSubscriptionId) {
      updates.stripeSubscriptionId = stripeSubscriptionId;
    }

    const [updatedUser] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async updateUserSubscription(userId: string, plan: string, status: string): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        currentPlan: plan,
        subscriptionStatus: status,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  async incrementUserImageTokens(userId: string, amount: number): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        imageTokensUsed: sql`${users.imageTokensUsed} + ${amount}`,
        updatedAt: new Date(),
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
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }

  // ========================================
  // SITE OPERATIONS
  // ========================================
  async createSite(siteData: InsertSite): Promise<Site> {
    const [site] = await db.insert(sites).values(siteData).returning();
    return site;
  }

  async getSite(id: string): Promise<Site | undefined> {
    const [site] = await db.select().from(sites).where(eq(sites.id, id));
    return site || undefined;
  }

  async getUserSites(userId: string): Promise<Site[]> {
    return await db.select().from(sites).where(eq(sites.userId, userId)).orderBy(desc(sites.createdAt));
  }

  async updateSite(id: string, updates: Partial<InsertSite>): Promise<Site> {
    const [updatedSite] = await db
      .update(sites)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sites.id, id))
      .returning();
    return updatedSite;
  }

  async deleteSite(id: string): Promise<void> {
    await db.delete(sites).where(eq(sites.id, id));
  }

  async publishSite(id: string, htmlContent: string): Promise<Site> {
    const [publishedSite] = await db
      .update(sites)
      .set({
        isPublished: true,
        htmlContent,
        updatedAt: new Date(),
      })
      .where(eq(sites.id, id))
      .returning();
    return publishedSite;
  }

  async getSiteByDomain(domain: string): Promise<Site | undefined> {
    const [site] = await db.select().from(sites)
      .where(or(eq(sites.domain, domain), eq(sites.customDomain, domain)));
    return site || undefined;
  }

  // ========================================
  // TEMPLATE OPERATIONS
  // ========================================
  async createTemplate(templateData: InsertTemplate): Promise<Template> {
    const [template] = await db.insert(templates).values(templateData).returning();
    return template;
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    const [template] = await db.select().from(templates).where(eq(templates.id, id));
    return template || undefined;
  }

  async getAllTemplates(): Promise<Template[]> {
    return await db.select().from(templates)
      .where(eq(templates.isActive, true))
      .orderBy(desc(templates.createdAt));
  }

  async getTemplatesByCategory(category: string): Promise<Template[]> {
    return await db.select().from(templates)
      .where(and(eq(templates.category, category), eq(templates.isActive, true)))
      .orderBy(desc(templates.downloadCount));
  }

  async updateTemplate(id: string, updates: Partial<InsertTemplate>): Promise<Template> {
    const [updatedTemplate] = await db
      .update(templates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(templates.id, id))
      .returning();
    return updatedTemplate;
  }

  async deleteTemplate(id: string): Promise<void> {
    await db.delete(templates).where(eq(templates.id, id));
  }

  // ========================================
  // THEME OPERATIONS
  // ========================================
  async createTheme(themeData: InsertTheme): Promise<Theme> {
    const [theme] = await db.insert(themes).values(themeData).returning();
    return theme;
  }

  async getTheme(id: string): Promise<Theme | undefined> {
    const [theme] = await db.select().from(themes).where(eq(themes.id, id));
    return theme || undefined;
  }

  async getAllThemes(): Promise<Theme[]> {
    return await db.select().from(themes)
      .where(eq(themes.isActive, true))
      .orderBy(desc(themes.createdAt));
  }

  async updateTheme(id: string, updates: Partial<InsertTheme>): Promise<Theme> {
    const [updatedTheme] = await db
      .update(themes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(themes.id, id))
      .returning();
    return updatedTheme;
  }

  async deleteTheme(id: string): Promise<void> {
    await db.delete(themes).where(eq(themes.id, id));
  }

  // ========================================
  // SITE PAGES OPERATIONS
  // ========================================
  async createSitePage(pageData: InsertSitePage): Promise<SitePage> {
    const [page] = await db.insert(sitePages).values(pageData).returning();
    return page;
  }

  async getSitePage(id: string): Promise<SitePage | undefined> {
    const [page] = await db.select().from(sitePages).where(eq(sitePages.id, id));
    return page || undefined;
  }

  async getSitePages(siteId: string): Promise<SitePage[]> {
    return await db.select().from(sitePages)
      .where(eq(sitePages.siteId, siteId))
      .orderBy(asc(sitePages.sortOrder));
  }

  async getSitePageBySlug(siteId: string, slug: string): Promise<SitePage | undefined> {
    const [page] = await db.select().from(sitePages)
      .where(and(eq(sitePages.siteId, siteId), eq(sitePages.slug, slug)));
    return page || undefined;
  }

  async updateSitePage(id: string, updates: Partial<InsertSitePage>): Promise<SitePage> {
    const [updatedPage] = await db
      .update(sitePages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sitePages.id, id))
      .returning();
    return updatedPage;
  }

  async deleteSitePage(id: string): Promise<void> {
    await db.delete(sitePages).where(eq(sitePages.id, id));
  }

  // ========================================
  // MEDIA FILES OPERATIONS
  // ========================================
  async createMediaFile(fileData: InsertMediaFile): Promise<MediaFile> {
    const [file] = await db.insert(mediaFiles).values(fileData).returning();
    return file;
  }

  async getMediaFile(id: string): Promise<MediaFile | undefined> {
    const [file] = await db.select().from(mediaFiles).where(eq(mediaFiles.id, id));
    return file || undefined;
  }

  async getUserMediaFiles(userId: string): Promise<MediaFile[]> {
    return await db.select().from(mediaFiles)
      .where(eq(mediaFiles.userId, userId))
      .orderBy(desc(mediaFiles.createdAt));
  }

  async getSiteMediaFiles(siteId: string): Promise<MediaFile[]> {
    return await db.select().from(mediaFiles)
      .where(eq(mediaFiles.siteId, siteId))
      .orderBy(desc(mediaFiles.createdAt));
  }

  async updateMediaFile(id: string, updates: Partial<InsertMediaFile>): Promise<MediaFile> {
    const [updatedFile] = await db
      .update(mediaFiles)
      .set(updates)
      .where(eq(mediaFiles.id, id))
      .returning();
    return updatedFile;
  }

  async deleteMediaFile(id: string): Promise<void> {
    await db.delete(mediaFiles).where(eq(mediaFiles.id, id));
  }

  // ========================================
  // PRODUCT OPERATIONS (continuing with similar patterns...)
  // ========================================
  async createProduct(productData: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(productData).returning();
    return product;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getSiteProducts(siteId: string): Promise<Product[]> {
    return await db.select().from(products)
      .where(eq(products.siteId, siteId))
      .orderBy(desc(products.createdAt));
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // ========================================
  // Continuer avec les autres opérations...
  // ========================================
  
  // Implémentation simplifiée des autres méthodes pour garder le fichier concis
  // En production, toutes ces méthodes seraient entièrement implémentées

  async createProductVariant(variantData: InsertProductVariant): Promise<ProductVariant> {
    const [variant] = await db.insert(productVariants).values(variantData).returning();
    return variant;
  }

  async getProductVariant(id: string): Promise<ProductVariant | undefined> {
    const [variant] = await db.select().from(productVariants).where(eq(productVariants.id, id));
    return variant || undefined;
  }

  async getProductVariants(productId: string): Promise<ProductVariant[]> {
    return await db.select().from(productVariants).where(eq(productVariants.productId, productId));
  }

  async updateProductVariant(id: string, updates: Partial<InsertProductVariant>): Promise<ProductVariant> {
    const [updated] = await db.update(productVariants).set({ ...updates, updatedAt: new Date() }).where(eq(productVariants.id, id)).returning();
    return updated;
  }

  async deleteProductVariant(id: string): Promise<void> {
    await db.delete(productVariants).where(eq(productVariants.id, id));
  }

  // Order operations
  async createOrder(orderData: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(orderData).returning();
    return order;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getSiteOrders(siteId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.siteId, siteId)).orderBy(desc(orders.createdAt));
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [updated] = await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return updated;
  }

  async updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order> {
    const [updated] = await db.update(orders).set({ ...updates, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return updated;
  }

  async createOrderItem(itemData: InsertOrderItem): Promise<OrderItem> {
    const [item] = await db.insert(orderItems).values(itemData).returning();
    return item;
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  // Blog operations
  async createBlogPost(postData: InsertBlogPost): Promise<BlogPost> {
    const [post] = await db.insert(blogPosts).values(postData).returning();
    return post;
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return post || undefined;
  }

  async getSiteBlogPosts(siteId: string): Promise<BlogPost[]> {
    return await db.select().from(blogPosts).where(eq(blogPosts.siteId, siteId)).orderBy(desc(blogPosts.createdAt));
  }

  async getBlogPostBySlug(siteId: string, slug: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(and(eq(blogPosts.siteId, siteId), eq(blogPosts.slug, slug)));
    return post || undefined;
  }

  async updateBlogPost(id: string, updates: Partial<InsertBlogPost>): Promise<BlogPost> {
    const [updated] = await db.update(blogPosts).set({ ...updates, updatedAt: new Date() }).where(eq(blogPosts.id, id)).returning();
    return updated;
  }

  async deleteBlogPost(id: string): Promise<void> {
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
  }

  async publishBlogPost(id: string): Promise<BlogPost> {
    const [published] = await db.update(blogPosts).set({ isPublished: true, publishedAt: new Date(), updatedAt: new Date() }).where(eq(blogPosts.id, id)).returning();
    return published;
  }

  // Chat operations (implémentation simplifiée)
  async createChatConversation(conversationData: InsertChatConversation): Promise<ChatConversation> {
    const [conversation] = await db.insert(chatConversations).values(conversationData).returning();
    return conversation;
  }

  async getChatConversation(id: string): Promise<ChatConversation | undefined> {
    const [conversation] = await db.select().from(chatConversations).where(eq(chatConversations.id, id));
    return conversation || undefined;
  }

  async getUserChatConversations(userId: string): Promise<ChatConversation[]> {
    return await db.select().from(chatConversations).where(eq(chatConversations.userId, userId)).orderBy(desc(chatConversations.updatedAt));
  }

  async updateChatConversation(id: string, updates: Partial<InsertChatConversation>): Promise<ChatConversation> {
    const [updated] = await db.update(chatConversations).set({ ...updates, updatedAt: new Date() }).where(eq(chatConversations.id, id)).returning();
    return updated;
  }

  async deleteChatConversation(id: string): Promise<void> {
    await db.delete(chatConversations).where(eq(chatConversations.id, id));
  }

  async createChatMessage(messageData: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db.insert(chatMessages).values(messageData).returning();
    return message;
  }

  async getChatMessage(id: string): Promise<ChatMessage | undefined> {
    const [message] = await db.select().from(chatMessages).where(eq(chatMessages.id, id));
    return message || undefined;
  }

  async getConversationMessages(conversationId: string): Promise<ChatMessage[]> {
    return await db.select().from(chatMessages).where(eq(chatMessages.conversationId, conversationId)).orderBy(asc(chatMessages.createdAt));
  }

  async deleteChatMessage(id: string): Promise<void> {
    await db.delete(chatMessages).where(eq(chatMessages.id, id));
  }

  // Generated Images operations
  async saveGeneratedImage(imageData: InsertGeneratedImage): Promise<GeneratedImage> {
    const [image] = await db.insert(generatedImages).values(imageData).returning();
    return image;
  }

  async getGeneratedImageById(id: string): Promise<GeneratedImage | undefined> {
    const [image] = await db.select().from(generatedImages).where(eq(generatedImages.id, id));
    return image || undefined;
  }

  async getUserGeneratedImages(userId: string): Promise<GeneratedImage[]> {
    return await db.select().from(generatedImages).where(eq(generatedImages.userId, userId)).orderBy(desc(generatedImages.createdAt));
  }

  async updateGeneratedImage(id: string, updates: Partial<InsertGeneratedImage>): Promise<GeneratedImage> {
    const [updated] = await db.update(generatedImages).set(updates).where(eq(generatedImages.id, id)).returning();
    return updated;
  }

  async deleteGeneratedImage(id: string): Promise<void> {
    await db.delete(generatedImages).where(eq(generatedImages.id, id));
  }

  // Stubs pour les autres opérations - implémentation complète nécessaire en production
  async createInvoice(invoiceData: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db.insert(invoices).values(invoiceData).returning();
    return invoice;
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice || undefined;
  }

  async getUserInvoices(userId: string): Promise<Invoice[]> {
    return await db.select().from(invoices).where(eq(invoices.userId, userId)).orderBy(desc(invoices.createdAt));
  }

  async updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const [updated] = await db.update(invoices).set({ ...updates, updatedAt: new Date() }).where(eq(invoices.id, id)).returning();
    return updated;
  }

  // Stubs pour toutes les autres méthodes - implémentation simplifiée
  async createBlogComment(): Promise<BlogComment> { throw new Error("Not implemented"); }
  async getBlogComment(): Promise<BlogComment | undefined> { throw new Error("Not implemented"); }
  async getBlogComments(): Promise<BlogComment[]> { throw new Error("Not implemented"); }
  async updateBlogComment(): Promise<BlogComment> { throw new Error("Not implemented"); }
  async deleteBlogComment(): Promise<void> { throw new Error("Not implemented"); }
  async createSiteAnalytics(): Promise<SiteAnalytics> { throw new Error("Not implemented"); }
  async getSiteAnalytics(): Promise<SiteAnalytics | undefined> { throw new Error("Not implemented"); }
  async getSiteAnalyticsRange(): Promise<SiteAnalytics[]> { throw new Error("Not implemented"); }
  async createPageView(): Promise<PageView> { throw new Error("Not implemented"); }
  async getSitePageViews(): Promise<PageView[]> { throw new Error("Not implemented"); }
  async getPageViewsCount(): Promise<number> { throw new Error("Not implemented"); }
  async createNotification(): Promise<Notification> { throw new Error("Not implemented"); }
  async getUserNotifications(): Promise<Notification[]> { throw new Error("Not implemented"); }
  async markNotificationAsRead(): Promise<Notification> { throw new Error("Not implemented"); }
  async deleteNotification(): Promise<void> { throw new Error("Not implemented"); }
  async createActivityLog(): Promise<ActivityLog> { throw new Error("Not implemented"); }
  async getUserActivityLogs(): Promise<ActivityLog[]> { throw new Error("Not implemented"); }
  async getSiteActivityLogs(): Promise<ActivityLog[]> { throw new Error("Not implemented"); }
  async createExtension(): Promise<Extension> { throw new Error("Not implemented"); }
  async getExtension(): Promise<Extension | undefined> { throw new Error("Not implemented"); }
  async getAllExtensions(): Promise<Extension[]> { throw new Error("Not implemented"); }
  async getExtensionsByCategory(): Promise<Extension[]> { throw new Error("Not implemented"); }
  async updateExtension(): Promise<Extension> { throw new Error("Not implemented"); }
  async deleteExtension(): Promise<void> { throw new Error("Not implemented"); }
  async installSiteExtension(): Promise<SiteExtension> { throw new Error("Not implemented"); }
  async getSiteExtensions(): Promise<SiteExtension[]> { throw new Error("Not implemented"); }
  async updateSiteExtension(): Promise<SiteExtension> { throw new Error("Not implemented"); }
  async uninstallSiteExtension(): Promise<void> { throw new Error("Not implemented"); }
  async createApiKey(): Promise<ApiKey> { throw new Error("Not implemented"); }
  async getUserApiKeys(): Promise<ApiKey[]> { throw new Error("Not implemented"); }
  async getApiKeyByHash(): Promise<ApiKey | undefined> { throw new Error("Not implemented"); }
  async updateApiKey(): Promise<ApiKey> { throw new Error("Not implemented"); }
  async deleteApiKey(): Promise<void> { throw new Error("Not implemented"); }
  async createWebhook(): Promise<Webhook> { throw new Error("Not implemented"); }
  async getUserWebhooks(): Promise<Webhook[]> { throw new Error("Not implemented"); }
  async getSiteWebhooks(): Promise<Webhook[]> { throw new Error("Not implemented"); }
  async updateWebhook(): Promise<Webhook> { throw new Error("Not implemented"); }
  async deleteWebhook(): Promise<void> { throw new Error("Not implemented"); }
}

export const storage = new DatabaseStorage();