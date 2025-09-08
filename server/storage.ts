import {
  users,
  sites,
  products,
  orders,
  invoices,
  blogPosts,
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
} from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private sites: Map<string, Site> = new Map();
  private products: Map<string, Product> = new Map();
  private orders: Map<string, Order> = new Map();
  private invoices: Map<string, Invoice> = new Map();
  private blogPosts: Map<string, BlogPost> = new Map();

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = Array.from(this.users.values()).find(u => u.id === userData.id);
    
    if (existingUser) {
      const updatedUser: User = {
        ...existingUser,
        ...userData,
        updatedAt: new Date(),
      };
      this.users.set(existingUser.id, updatedUser);
      return updatedUser;
    }

    const id = userData.id || randomUUID();
    const user: User = {
      ...userData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as User;
    
    this.users.set(id, user);
    return user;
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");

    const updatedUser: User = {
      ...user,
      stripeCustomerId,
      stripeSubscriptionId: stripeSubscriptionId || user.stripeSubscriptionId,
      updatedAt: new Date(),
    };

    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async updateUserSubscription(userId: string, plan: string, status: string): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");

    const updatedUser: User = {
      ...user,
      currentPlan: plan,
      subscriptionStatus: status,
      updatedAt: new Date(),
    };

    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  // Site operations
  async createSite(siteData: InsertSite): Promise<Site> {
    const id = randomUUID();
    const site: Site = {
      ...siteData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Site;

    this.sites.set(id, site);
    return site;
  }

  async getSite(id: string): Promise<Site | undefined> {
    return this.sites.get(id);
  }

  async getUserSites(userId: string): Promise<Site[]> {
    return Array.from(this.sites.values()).filter(site => site.userId === userId);
  }

  async updateSite(id: string, updates: Partial<InsertSite>): Promise<Site> {
    const site = this.sites.get(id);
    if (!site) throw new Error("Site not found");

    const updatedSite: Site = {
      ...site,
      ...updates,
      updatedAt: new Date(),
    };

    this.sites.set(id, updatedSite);
    return updatedSite;
  }

  async deleteSite(id: string): Promise<void> {
    this.sites.delete(id);
    // Also delete related data
    Array.from(this.products.entries()).forEach(([productId, product]) => {
      if (product.siteId === id) this.products.delete(productId);
    });
    Array.from(this.orders.entries()).forEach(([orderId, order]) => {
      if (order.siteId === id) this.orders.delete(orderId);
    });
    Array.from(this.blogPosts.entries()).forEach(([postId, post]) => {
      if (post.siteId === id) this.blogPosts.delete(postId);
    });
  }

  async publishSite(id: string, htmlContent: string): Promise<Site> {
    const site = this.sites.get(id);
    if (!site) throw new Error("Site not found");

    const updatedSite: Site = {
      ...site,
      htmlContent,
      isPublished: true,
      updatedAt: new Date(),
    };

    this.sites.set(id, updatedSite);
    return updatedSite;
  }

  // Product operations
  async createProduct(productData: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...productData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Product;

    this.products.set(id, product);
    return product;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getSiteProducts(siteId: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(product => product.siteId === siteId);
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const product = this.products.get(id);
    if (!product) throw new Error("Product not found");

    const updatedProduct: Product = {
      ...product,
      ...updates,
      updatedAt: new Date(),
    };

    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    this.products.delete(id);
  }

  // Order operations
  async createOrder(orderData: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...orderData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Order;

    this.orders.set(id, order);
    return order;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getSiteOrders(siteId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.siteId === siteId);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const order = this.orders.get(id);
    if (!order) throw new Error("Order not found");

    const updatedOrder: Order = {
      ...order,
      status,
      updatedAt: new Date(),
    };

    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Invoice operations
  async createInvoice(invoiceData: InsertInvoice): Promise<Invoice> {
    const id = randomUUID();
    const invoice: Invoice = {
      ...invoiceData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Invoice;

    this.invoices.set(id, invoice);
    return invoice;
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async getUserInvoices(userId: string): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).filter(invoice => invoice.userId === userId);
  }

  async updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const invoice = this.invoices.get(id);
    if (!invoice) throw new Error("Invoice not found");

    const updatedInvoice: Invoice = {
      ...invoice,
      ...updates,
      updatedAt: new Date(),
    };

    this.invoices.set(id, updatedInvoice);
    return updatedInvoice;
  }

  // Blog operations
  async createBlogPost(postData: InsertBlogPost): Promise<BlogPost> {
    const id = randomUUID();
    const post: BlogPost = {
      ...postData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as BlogPost;

    this.blogPosts.set(id, post);
    return post;
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    return this.blogPosts.get(id);
  }

  async getSiteBlogPosts(siteId: string): Promise<BlogPost[]> {
    return Array.from(this.blogPosts.values()).filter(post => post.siteId === siteId);
  }

  async updateBlogPost(id: string, updates: Partial<InsertBlogPost>): Promise<BlogPost> {
    const post = this.blogPosts.get(id);
    if (!post) throw new Error("Blog post not found");

    const updatedPost: BlogPost = {
      ...post,
      ...updates,
      updatedAt: new Date(),
    };

    this.blogPosts.set(id, updatedPost);
    return updatedPost;
  }

  async deleteBlogPost(id: string): Promise<void> {
    this.blogPosts.delete(id);
  }

  async publishBlogPost(id: string): Promise<BlogPost> {
    const post = this.blogPosts.get(id);
    if (!post) throw new Error("Blog post not found");

    const updatedPost: BlogPost = {
      ...post,
      isPublished: true,
      publishedAt: new Date(),
      updatedAt: new Date(),
    };

    this.blogPosts.set(id, updatedPost);
    return updatedPost;
  }
}

export const storage = new MemStorage();
