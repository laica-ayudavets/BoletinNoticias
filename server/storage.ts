import { 
  type User,
  type UpsertUser,
  type SearchConfiguration,
  type InsertSearchConfig,
  type ScrapedNews,
  type InsertScrapedNews,
  type Newsletter,
  type InsertNewsletter
} from "@shared/schema";
import { db } from "./db";
import { users, searchConfigurations, scrapedNews, newsletters } from "@shared/schema";
import { eq, desc, inArray } from "drizzle-orm";

export interface IStorage {
  // Users (supports both Replit Auth and email/password auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Search Configurations
  getSearchConfig(id: string): Promise<SearchConfiguration | undefined>;
  getUserSearchConfigs(userId: string): Promise<SearchConfiguration[]>;
  createSearchConfig(config: InsertSearchConfig): Promise<SearchConfiguration>;
  updateSearchConfig(id: string, config: Partial<InsertSearchConfig>): Promise<SearchConfiguration | undefined>;
  deleteSearchConfig(id: string): Promise<void>;

  // Scraped News
  getScrapedNews(id: string): Promise<ScrapedNews | undefined>;
  getNewsByConfigId(configId: string): Promise<ScrapedNews[]>;
  getNewsByIds(ids: string[]): Promise<ScrapedNews[]>;
  createScrapedNews(news: InsertScrapedNews): Promise<ScrapedNews>;
  createMultipleNews(newsList: InsertScrapedNews[]): Promise<ScrapedNews[]>;
  deleteOldNews(configId: string, daysToKeep: number): Promise<void>;

  // Newsletters
  getNewsletter(id: string): Promise<Newsletter | undefined>;
  getUserNewsletters(userId: string): Promise<Newsletter[]>;
  createNewsletter(newsletter: InsertNewsletter): Promise<Newsletter>;
  updateNewsletter(id: string, newsletter: Partial<InsertNewsletter>): Promise<Newsletter | undefined>;
  deleteNewsletter(id: string): Promise<void>;
  getScheduledNewsletters(): Promise<Newsletter[]>;
}

export class DbStorage implements IStorage {
  // Users (supports both Replit Auth and email/password auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Search Configurations
  async getSearchConfig(id: string): Promise<SearchConfiguration | undefined> {
    const [config] = await db.select().from(searchConfigurations).where(eq(searchConfigurations.id, id)).limit(1);
    return config;
  }

  async getUserSearchConfigs(userId: string): Promise<SearchConfiguration[]> {
    return await db.select().from(searchConfigurations).where(eq(searchConfigurations.userId, userId)).orderBy(desc(searchConfigurations.createdAt));
  }

  async createSearchConfig(config: InsertSearchConfig): Promise<SearchConfiguration> {
    const [created] = await db.insert(searchConfigurations).values(config).returning();
    return created;
  }

  async updateSearchConfig(id: string, config: Partial<InsertSearchConfig>): Promise<SearchConfiguration | undefined> {
    const [updated] = await db.update(searchConfigurations).set({ ...config, updatedAt: new Date() }).where(eq(searchConfigurations.id, id)).returning();
    return updated;
  }

  async deleteSearchConfig(id: string): Promise<void> {
    await db.delete(searchConfigurations).where(eq(searchConfigurations.id, id));
  }

  // Scraped News
  async getScrapedNews(id: string): Promise<ScrapedNews | undefined> {
    const [news] = await db.select().from(scrapedNews).where(eq(scrapedNews.id, id)).limit(1);
    return news;
  }

  async getNewsByConfigId(configId: string): Promise<ScrapedNews[]> {
    return await db.select().from(scrapedNews).where(eq(scrapedNews.configId, configId)).orderBy(desc(scrapedNews.createdAt));
  }

  async getNewsByIds(ids: string[]): Promise<ScrapedNews[]> {
    if (ids.length === 0) return [];
    return await db.select().from(scrapedNews).where(inArray(scrapedNews.id, ids));
  }

  async createScrapedNews(news: InsertScrapedNews): Promise<ScrapedNews> {
    const [created] = await db.insert(scrapedNews).values(news).returning();
    return created;
  }

  async createMultipleNews(newsList: InsertScrapedNews[]): Promise<ScrapedNews[]> {
    if (newsList.length === 0) return [];
    return await db.insert(scrapedNews).values(newsList).returning();
  }

  async deleteOldNews(configId: string, daysToKeep: number): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    await db.delete(scrapedNews).where(eq(scrapedNews.configId, configId));
  }

  // Newsletters
  async getNewsletter(id: string): Promise<Newsletter | undefined> {
    const [newsletter] = await db.select().from(newsletters).where(eq(newsletters.id, id)).limit(1);
    return newsletter;
  }

  async getUserNewsletters(userId: string): Promise<Newsletter[]> {
    return await db.select().from(newsletters).where(eq(newsletters.userId, userId)).orderBy(desc(newsletters.createdAt));
  }

  async createNewsletter(newsletter: InsertNewsletter): Promise<Newsletter> {
    const [created] = await db.insert(newsletters).values(newsletter).returning();
    return created;
  }

  async updateNewsletter(id: string, newsletter: Partial<InsertNewsletter>): Promise<Newsletter | undefined> {
    const [updated] = await db.update(newsletters).set({ ...newsletter, updatedAt: new Date() }).where(eq(newsletters.id, id)).returning();
    return updated;
  }

  async deleteNewsletter(id: string): Promise<void> {
    await db.delete(newsletters).where(eq(newsletters.id, id));
  }

  async getScheduledNewsletters(): Promise<Newsletter[]> {
    const now = new Date();
    return await db.select().from(newsletters).where(eq(newsletters.status, 'scheduled'));
  }
}

export const storage = new DbStorage();
