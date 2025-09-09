import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  integer,
  boolean,
  unique,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// ========================================
// TABLES SYSTEME ET AUTHENTIFICATION
// ========================================

// Session storage table (OBLIGATOIRE pour Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (OBLIGATOIRE pour Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  currentPlan: varchar("current_plan").default("none"), // none, classic, medium, big
  subscriptionStatus: varchar("subscription_status").default("inactive"), // active, inactive, past_due, canceled
  role: varchar("role").default("user"), // user, admin, super_admin
  isUnlimited: boolean("is_unlimited").default(false),
  freeUsagesLeft: integer("free_usages_left").default(3),
  
  // Usage tracking
  aiGenerationsUsed: integer("ai_generations_used").default(0),
  sitesCreated: integer("sites_created").default(0),
  pagesCreated: integer("pages_created").default(0),
  blogPostsCreated: integer("blog_posts_created").default(0),
  productsCreated: integer("products_created").default(0),
  chatInteractions: integer("chat_interactions").default(0),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  featuresUsed: text("features_used").array().default([]),
  
  // Système tokens images IA
  imageTokensUsed: integer("image_tokens_used").default(0),
  imageTokensLimit: integer("image_tokens_limit").default(10),
  lastImageTokenReset: timestamp("last_image_token_reset").defaultNow(),
  
  // IA intelligente avec mémoire
  aiMemory: text("ai_memory"), // JSON
  aiLearningData: text("ai_learning_data"), // JSON
  aiPersonality: varchar("ai_personality").default("helpful"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ========================================
// TEMPLATES ET THEMES
// ========================================

export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // business, ecommerce, portfolio, blog, etc.
  difficulty: varchar("difficulty").default("beginner"), // beginner, intermediate, advanced
  previewImage: varchar("preview_image"),
  thumbnailImage: varchar("thumbnail_image"),
  demoUrl: varchar("demo_url"),
  htmlContent: text("html_content").notNull(),
  cssContent: text("css_content").notNull(),
  jsContent: text("js_content"),
  configData: jsonb("config_data"), // Configuration spéciale du template
  tags: text("tags").array().default([]),
  isActive: boolean("is_active").default(true),
  isPremium: boolean("is_premium").default(false),
  exclusivityLevel: varchar("exclusivity_level").default("free"), // free, classic, medium, big
  downloadCount: integer("download_count").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  ratingCount: integer("rating_count").default(0),
  createdById: varchar("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const themes = pgTable("themes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  colorPalette: jsonb("color_palette").notNull(), // Palette de couleurs
  fonts: jsonb("fonts"), // Configuration des polices
  spacing: jsonb("spacing"), // Configuration des espacements
  borderRadius: jsonb("border_radius"), // Configuration des bordures
  shadows: jsonb("shadows"), // Configuration des ombres
  customCss: text("custom_css"),
  previewImage: varchar("preview_image"),
  isActive: boolean("is_active").default(true),
  isPremium: boolean("is_premium").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ========================================
// SITES ET CONTENU
// ========================================

export const sites = pgTable("sites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  domain: varchar("domain"),
  customDomain: varchar("custom_domain"),
  content: jsonb("content"),
  htmlContent: text("html_content"),
  isPublished: boolean("is_published").default(false),
  sectorType: varchar("sector_type"),
  businessDescription: text("business_description"),
  logoUrl: varchar("logo_url"),
  colorPalette: varchar("color_palette"),
  template: varchar("template").default("default"),
  templateId: varchar("template_id").references(() => templates.id),
  themeId: varchar("theme_id").references(() => themes.id),
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  seoKeywords: text("seo_keywords").array(),
  favicon: varchar("favicon"),
  googleAnalyticsId: varchar("google_analytics_id"),
  facebookPixelId: varchar("facebook_pixel_id"),
  isPasswordProtected: boolean("is_password_protected").default(false),
  password: varchar("password"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sitePages = pgTable("site_pages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  slug: varchar("slug").notNull(),
  title: varchar("title"),
  content: jsonb("content"),
  htmlContent: text("html_content"),
  metaDescription: text("meta_description"),
  metaKeywords: text("meta_keywords").array(),
  isPublished: boolean("is_published").default(false),
  sortOrder: integer("sort_order").default(0),
  parentPageId: varchar("parent_page_id").references(() => sitePages.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique("unique_site_page_slug").on(table.siteId, table.slug),
]);

export const mediaFiles = pgTable("media_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  siteId: varchar("site_id").references(() => sites.id, { onDelete: "cascade" }),
  fileName: varchar("file_name").notNull(),
  originalName: varchar("original_name").notNull(),
  fileType: varchar("file_type").notNull(), // image, video, audio, document
  mimeType: varchar("mime_type").notNull(),
  fileSize: integer("file_size").notNull(), // en bytes
  filePath: varchar("file_path").notNull(),
  fileUrl: varchar("file_url").notNull(),
  thumbnailUrl: varchar("thumbnail_url"),
  alt: varchar("alt"),
  caption: text("caption"),
  tags: text("tags").array().default([]),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// ========================================
// E-COMMERCE
// ========================================

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  description: text("description"),
  shortDescription: text("short_description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: decimal("compare_at_price", { precision: 10, scale: 2 }),
  sku: varchar("sku"),
  barcode: varchar("barcode"),
  weight: decimal("weight", { precision: 8, scale: 2 }),
  dimensions: jsonb("dimensions"), // {length, width, height}
  images: text("images").array(),
  category: varchar("category"),
  tags: text("tags").array(),
  stock: integer("stock").default(0),
  trackQuantity: boolean("track_quantity").default(true),
  allowBackorder: boolean("allow_backorder").default(false),
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  isDigital: boolean("is_digital").default(false),
  downloadLink: varchar("download_link"),
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const productVariants = pgTable("product_variants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: decimal("compare_at_price", { precision: 10, scale: 2 }),
  sku: varchar("sku"),
  barcode: varchar("barcode"),
  weight: decimal("weight", { precision: 8, scale: 2 }),
  stock: integer("stock").default(0),
  image: varchar("image"),
  options: jsonb("options"), // {color: "red", size: "L"}
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id),
  orderNumber: varchar("order_number").notNull().unique(),
  customerEmail: varchar("customer_email").notNull(),
  customerName: varchar("customer_name"),
  customerPhone: varchar("customer_phone"),
  billingAddress: jsonb("billing_address"),
  shippingAddress: jsonb("shipping_address"),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0.00"),
  shipping: decimal("shipping", { precision: 10, scale: 2 }).default("0.00"),
  discount: decimal("discount", { precision: 10, scale: 2 }).default("0.00"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("EUR"),
  status: varchar("status").default("pending"), // pending, paid, shipped, delivered, cancelled, refunded
  paymentStatus: varchar("payment_status").default("pending"), // pending, paid, failed, refunded
  fulfillmentStatus: varchar("fulfillment_status").default("unfulfilled"), // unfulfilled, partial, fulfilled
  paymentMethod: varchar("payment_method"),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  items: jsonb("items"),
  notes: text("notes"),
  trackingNumber: varchar("tracking_number"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: varchar("product_id").references(() => products.id),
  variantId: varchar("variant_id").references(() => productVariants.id),
  name: varchar("name").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  productSnapshot: jsonb("product_snapshot"), // Snapshot du produit au moment de la commande
});

// ========================================
// BLOG ET CONTENU
// ========================================

export const blogPosts = pgTable("blog_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  slug: varchar("slug").notNull(),
  content: text("content"),
  excerpt: text("excerpt"),
  featuredImage: varchar("featured_image"),
  author: varchar("author"),
  isPublished: boolean("is_published").default(false),
  publishedAt: timestamp("published_at"),
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  tags: text("tags").array(),
  viewCount: integer("view_count").default(0),
  commentCount: integer("comment_count").default(0),
  estimatedReadTime: integer("estimated_read_time"), // en minutes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique("unique_site_blog_slug").on(table.siteId, table.slug),
]);

export const blogComments = pgTable("blog_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  blogPostId: varchar("blog_post_id").notNull().references(() => blogPosts.id, { onDelete: "cascade" }),
  parentCommentId: varchar("parent_comment_id").references(() => blogComments.id),
  authorName: varchar("author_name").notNull(),
  authorEmail: varchar("author_email").notNull(),
  authorWebsite: varchar("author_website"),
  content: text("content").notNull(),
  isApproved: boolean("is_approved").default(false),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ========================================
// FACTURATION ET PAIEMENTS
// ========================================

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  subscriptionId: varchar("subscription_id"),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("eur"),
  status: varchar("status").default("draft"), // draft, paid, failed
  invoiceNumber: varchar("invoice_number").notNull(),
  invoiceDate: timestamp("invoice_date").defaultNow(),
  dueDate: timestamp("due_date"),
  paidAt: timestamp("paid_at"),
  stripeInvoiceId: varchar("stripe_invoice_id"),
  pdfUrl: varchar("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ========================================
// CHAT ET IA
// ========================================

export const chatConversations = pgTable("chat_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title"),
  context: jsonb("context"), // Contexte de la conversation
  metadata: jsonb("metadata"), // Métadonnées pour l'IA
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => chatConversations.id, { onDelete: "cascade" }),
  role: varchar("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // Métadonnées du message
  tokens: integer("tokens"), // Tokens utilisés pour ce message
  model: varchar("model"), // Modèle IA utilisé
  createdAt: timestamp("created_at").defaultNow(),
});

export const generatedImages = pgTable("generated_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  siteId: varchar("site_id").references(() => sites.id, { onDelete: "cascade" }),
  prompt: text("prompt").notNull(),
  imageUrl: varchar("image_url").notNull(),
  tokensUsed: integer("tokens_used").default(1),
  imageStyle: varchar("image_style").default("realistic"),
  dimensions: varchar("dimensions").default("1024x1024"),
  model: varchar("model").default("dall-e-3"),
  isUsedInSite: boolean("is_used_in_site").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// ========================================
// ANALYTICS ET STATISTIQUES
// ========================================

export const siteAnalytics = pgTable("site_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  pageViews: integer("page_views").default(0),
  uniqueVisitors: integer("unique_visitors").default(0),
  sessions: integer("sessions").default(0),
  bounceRate: decimal("bounce_rate", { precision: 5, scale: 2 }).default("0.00"),
  avgSessionDuration: integer("avg_session_duration").default(0), // en secondes
  topPages: jsonb("top_pages"), // Pages les plus visitées
  topReferrers: jsonb("top_referrers"), // Sites référents
  deviceTypes: jsonb("device_types"), // desktop, mobile, tablet
  countries: jsonb("countries"), // Pays des visiteurs
}, (table) => [
  unique("unique_site_analytics_date").on(table.siteId, table.date),
]);

export const pageViews = pgTable("page_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  pageId: varchar("page_id").references(() => sitePages.id),
  blogPostId: varchar("blog_post_id").references(() => blogPosts.id),
  path: varchar("path").notNull(),
  referrer: varchar("referrer"),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address"),
  country: varchar("country"),
  device: varchar("device"), // desktop, mobile, tablet
  sessionId: varchar("session_id"),
  duration: integer("duration"), // temps passé sur la page en secondes
  createdAt: timestamp("created_at").defaultNow(),
});

// ========================================
// NOTIFICATIONS ET ACTIVITÉS
// ========================================

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(), // info, warning, error, success
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  actionUrl: varchar("action_url"),
  actionText: varchar("action_text"),
  isRead: boolean("is_read").default(false),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }),
  siteId: varchar("site_id").references(() => sites.id, { onDelete: "cascade" }),
  action: varchar("action").notNull(), // create, update, delete, publish, etc.
  resource: varchar("resource").notNull(), // site, page, product, blog_post, etc.
  resourceId: varchar("resource_id"),
  details: jsonb("details"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ========================================
// EXTENSIONS ET PLUGINS
// ========================================

export const extensions = pgTable("extensions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  version: varchar("version").notNull(),
  category: varchar("category").notNull(), // forms, analytics, social, ecommerce, etc.
  icon: varchar("icon"),
  configSchema: jsonb("config_schema"), // Schema de configuration JSON
  codeContent: text("code_content"), // Code JavaScript/HTML de l'extension
  isActive: boolean("is_active").default(true),
  isPremium: boolean("is_premium").default(false),
  downloadCount: integer("download_count").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  ratingCount: integer("rating_count").default(0),
  authorId: varchar("author_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const siteExtensions = pgTable("site_extensions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteId: varchar("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  extensionId: varchar("extension_id").notNull().references(() => extensions.id),
  config: jsonb("config"), // Configuration spécifique pour ce site
  isEnabled: boolean("is_enabled").default(true),
  installedAt: timestamp("installed_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique("unique_site_extension").on(table.siteId, table.extensionId),
]);

// ========================================
// API ET INTÉGRATIONS
// ========================================

export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  keyHash: varchar("key_hash").notNull(), // Hash de la clé pour la sécurité
  permissions: text("permissions").array(), // read, write, admin
  lastUsedAt: timestamp("last_used_at"),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const webhooks = pgTable("webhooks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  siteId: varchar("site_id").references(() => sites.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  url: varchar("url").notNull(),
  events: text("events").array().notNull(), // order.created, form.submitted, etc.
  secret: varchar("secret"),
  isActive: boolean("is_active").default(true),
  lastTriggeredAt: timestamp("last_triggered_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ========================================
// RELATIONS DRIZZLE
// ========================================

export const usersRelations = relations(users, ({ many }) => ({
  sites: many(sites),
  chatConversations: many(chatConversations),
  generatedImages: many(generatedImages),
  mediaFiles: many(mediaFiles),
  notifications: many(notifications),
  activityLogs: many(activityLogs),
  apiKeys: many(apiKeys),
  webhooks: many(webhooks),
  invoices: many(invoices),
}));

export const sitesRelations = relations(sites, ({ one, many }) => ({
  user: one(users, { fields: [sites.userId], references: [users.id] }),
  template: one(templates, { fields: [sites.templateId], references: [templates.id] }),
  theme: one(themes, { fields: [sites.themeId], references: [themes.id] }),
  pages: many(sitePages),
  products: many(products),
  blogPosts: many(blogPosts),
  orders: many(orders),
  mediaFiles: many(mediaFiles),
  analytics: many(siteAnalytics),
  pageViews: many(pageViews),
  extensions: many(siteExtensions),
  webhooks: many(webhooks),
  activityLogs: many(activityLogs),
}));

export const templatesRelations = relations(templates, ({ one, many }) => ({
  creator: one(users, { fields: [templates.createdById], references: [users.id] }),
  sites: many(sites),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  site: one(sites, { fields: [products.siteId], references: [sites.id] }),
  variants: many(productVariants),
  orderItems: many(orderItems),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  site: one(sites, { fields: [orders.siteId], references: [sites.id] }),
  items: many(orderItems),
}));

export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  site: one(sites, { fields: [blogPosts.siteId], references: [sites.id] }),
  comments: many(blogComments),
  pageViews: many(pageViews),
}));

export const chatConversationsRelations = relations(chatConversations, ({ one, many }) => ({
  user: one(users, { fields: [chatConversations.userId], references: [users.id] }),
  messages: many(chatMessages),
}));

export const extensionsRelations = relations(extensions, ({ one, many }) => ({
  author: one(users, { fields: [extensions.authorId], references: [users.id] }),
  siteExtensions: many(siteExtensions),
}));

// ========================================
// SCHEMAS D'INSERTION
// ========================================

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSiteSchema = createInsertSchema(sites).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertThemeSchema = createInsertSchema(themes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSitePageSchema = createInsertSchema(sitePages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMediaFileSchema = createInsertSchema(mediaFiles).omit({
  id: true,
  createdAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductVariantSchema = createInsertSchema(productVariants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBlogCommentSchema = createInsertSchema(blogComments).omit({
  id: true,
  createdAt: true,
});

export const insertChatConversationSchema = createInsertSchema(chatConversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertGeneratedImageSchema = createInsertSchema(generatedImages).omit({
  id: true,
  createdAt: true,
});

export const insertSiteAnalyticsSchema = createInsertSchema(siteAnalytics).omit({
  id: true,
});

export const insertPageViewSchema = createInsertSchema(pageViews).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  createdAt: true,
});

export const insertExtensionSchema = createInsertSchema(extensions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSiteExtensionSchema = createInsertSchema(siteExtensions).omit({
  id: true,
  installedAt: true,
  updatedAt: true,
});

export const insertApiKeySchema = createInsertSchema(apiKeys).omit({
  id: true,
  createdAt: true,
});

export const insertWebhookSchema = createInsertSchema(webhooks).omit({
  id: true,
  createdAt: true,
});

// ========================================
// TYPES TYPESCRIPT
// ========================================

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertSite = z.infer<typeof insertSiteSchema>;
export type Site = typeof sites.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Template = typeof templates.$inferSelect;
export type InsertTheme = z.infer<typeof insertThemeSchema>;
export type Theme = typeof themes.$inferSelect;
export type InsertSitePage = z.infer<typeof insertSitePageSchema>;
export type SitePage = typeof sitePages.$inferSelect;
export type InsertMediaFile = z.infer<typeof insertMediaFileSchema>;
export type MediaFile = typeof mediaFiles.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProductVariant = z.infer<typeof insertProductVariantSchema>;
export type ProductVariant = typeof productVariants.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type OrderItem = typeof orderItems.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogComment = z.infer<typeof insertBlogCommentSchema>;
export type BlogComment = typeof blogComments.$inferSelect;
export type InsertChatConversation = z.infer<typeof insertChatConversationSchema>;
export type ChatConversation = typeof chatConversations.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertGeneratedImage = z.infer<typeof insertGeneratedImageSchema>;
export type GeneratedImage = typeof generatedImages.$inferSelect;
export type InsertSiteAnalytics = z.infer<typeof insertSiteAnalyticsSchema>;
export type SiteAnalytics = typeof siteAnalytics.$inferSelect;
export type InsertPageView = z.infer<typeof insertPageViewSchema>;
export type PageView = typeof pageViews.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertExtension = z.infer<typeof insertExtensionSchema>;
export type Extension = typeof extensions.$inferSelect;
export type InsertSiteExtension = z.infer<typeof insertSiteExtensionSchema>;
export type SiteExtension = typeof siteExtensions.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertWebhook = z.infer<typeof insertWebhookSchema>;
export type Webhook = typeof webhooks.$inferSelect;