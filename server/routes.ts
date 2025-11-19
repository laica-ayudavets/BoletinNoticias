import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertSearchConfigSchema, insertNewsletterSchema, registerUserSchema, loginUserSchema } from "@shared/schema";
import { scrapeMultipleSources } from "./services/scraper";
import { generateMultipleSummaries } from "./services/aiSummarizer";
import { sendNewsletter, previewEmail } from "./services/emailService";
import { startScheduler } from "./services/scheduler";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Start the scheduler
  startScheduler();

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Remove sensitive fields before sending to client
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Registration endpoint for email/password users
  app.post('/api/auth/register', async (req, res) => {
    try {
      const validatedData = registerUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "El email ya está registrado" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);

      // Create user
      const user = await storage.createUser({
        id: nanoid(),
        email: validatedData.email,
        password: hashedPassword,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
      });

      // Set up session
      req.login({ claims: { sub: user.id } }, (err) => {
        if (err) {
          console.error("Error creating session:", err);
          return res.status(500).json({ message: "Error creating session" });
        }
        
        // Return user without password
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    } catch (error: any) {
      console.error("Error registering user:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Error al registrar usuario" });
    }
  });

  // Login endpoint for email/password users
  app.post('/api/auth/login', async (req, res) => {
    try {
      const validatedData = loginUserSchema.parse(req.body);
      
      // Find user by email
      const user = await storage.getUserByEmail(validatedData.email);
      if (!user || !user.password) {
        return res.status(401).json({ message: "Email o contraseña incorrectos" });
      }

      // Verify password
      const validPassword = await bcrypt.compare(validatedData.password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Email o contraseña incorrectos" });
      }

      // Set up session
      req.login({ claims: { sub: user.id } }, (err) => {
        if (err) {
          console.error("Error creating session:", err);
          return res.status(500).json({ message: "Error creating session" });
        }
        
        // Return user without password
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    } catch (error: any) {
      console.error("Error logging in:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Datos inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Error al iniciar sesión" });
    }
  });

  // Logout endpoint
  app.post('/api/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error("Error logging out:", err);
        return res.status(500).json({ message: "Error al cerrar sesión" });
      }
      res.json({ message: "Sesión cerrada exitosamente" });
    });
  });

  // Search Configuration routes
  app.get('/api/configs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const configs = await storage.getUserSearchConfigs(userId);
      res.json(configs);
    } catch (error) {
      console.error("Error fetching configs:", error);
      res.status(500).json({ message: "Failed to fetch configurations" });
    }
  });

  app.post('/api/configs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertSearchConfigSchema.parse({ ...req.body, userId });
      const config = await storage.createSearchConfig(data);
      res.json(config);
    } catch (error) {
      console.error("Error creating config:", error);
      res.status(500).json({ message: "Failed to create configuration" });
    }
  });

  app.patch('/api/configs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const existingConfig = await storage.getSearchConfig(id);
      if (!existingConfig) {
        return res.status(404).json({ message: "Configuration not found" });
      }
      
      if (existingConfig.userId !== userId) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to modify this configuration" });
      }
      
      const config = await storage.updateSearchConfig(id, req.body);
      res.json(config);
    } catch (error) {
      console.error("Error updating config:", error);
      res.status(500).json({ message: "Failed to update configuration" });
    }
  });

  app.delete('/api/configs/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const existingConfig = await storage.getSearchConfig(id);
      if (!existingConfig) {
        return res.status(404).json({ message: "Configuration not found" });
      }
      
      if (existingConfig.userId !== userId) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to delete this configuration" });
      }
      
      await storage.deleteSearchConfig(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting config:", error);
      res.status(500).json({ message: "Failed to delete configuration" });
    }
  });

  // News scraping and search
  app.post('/api/search', isAuthenticated, async (req: any, res) => {
    try {
      const { configId } = req.body;
      const userId = req.user.claims.sub;
      
      const config = await storage.getSearchConfig(configId);
      
      if (!config) {
        return res.status(404).json({ message: "Configuration not found" });
      }
      
      if (config.userId !== userId) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to use this configuration" });
      }

      const sources = config.sources as any[];
      const topics = config.topics;

      console.log(`Starting search for config ${configId}`);
      const scrapedResults = await scrapeMultipleSources(sources, topics);

      const allArticles: any[] = [];
      scrapedResults.forEach((articles, source) => {
        articles.forEach(article => {
          allArticles.push({
            ...article,
            source: new URL(source).hostname,
          });
        });
      });

      console.log(`Scraped ${allArticles.length} articles, generating summaries...`);
      const summaries = await generateMultipleSummaries(allArticles);

      const newsToInsert = allArticles.map((article, index) => ({
        configId: config.id,
        title: article.title,
        url: article.url,
        source: article.source,
        publishedAt: article.publishedAt,
        scrapedContent: article.content,
        aiSummary: summaries[index],
      }));

      const createdNews = await storage.createMultipleNews(newsToInsert);
      console.log(`Created ${createdNews.length} news items`);

      res.json(createdNews);
    } catch (error) {
      console.error("Error searching news:", error);
      res.status(500).json({ message: "Failed to search news" });
    }
  });

  app.get('/api/news/:configId', isAuthenticated, async (req: any, res) => {
    try {
      const { configId } = req.params;
      const userId = req.user.claims.sub;
      
      const config = await storage.getSearchConfig(configId);
      if (!config) {
        return res.status(404).json({ message: "Configuration not found" });
      }
      
      if (config.userId !== userId) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to access this data" });
      }
      
      const news = await storage.getNewsByConfigId(configId);
      res.json(news);
    } catch (error) {
      console.error("Error fetching news:", error);
      res.status(500).json({ message: "Failed to fetch news" });
    }
  });

  // Newsletter routes
  app.get('/api/newsletters', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const newsletters = await storage.getUserNewsletters(userId);
      res.json(newsletters);
    } catch (error) {
      console.error("Error fetching newsletters:", error);
      res.status(500).json({ message: "Failed to fetch newsletters" });
    }
  });

  app.post('/api/newsletters', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertNewsletterSchema.parse({ ...req.body, userId });
      const newsletter = await storage.createNewsletter(data);
      res.json(newsletter);
    } catch (error) {
      console.error("Error creating newsletter:", error);
      res.status(500).json({ message: "Failed to create newsletter" });
    }
  });

  app.post('/api/newsletters/:id/send', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const newsletter = await storage.getNewsletter(id);
      
      if (!newsletter) {
        return res.status(404).json({ message: "Newsletter not found" });
      }
      
      if (newsletter.userId !== userId) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to send this newsletter" });
      }

      const news = await storage.getNewsByIds(newsletter.selectedNewsIds);
      
      const success = await sendNewsletter({
        subject: newsletter.subject,
        recipients: newsletter.recipients,
        news,
      });

      if (success) {
        await storage.updateNewsletter(id, {
          status: 'sent',
          sentAt: new Date(),
        });
        res.json({ success: true, message: "Newsletter sent successfully" });
      } else {
        res.status(500).json({ message: "Failed to send newsletter" });
      }
    } catch (error) {
      console.error("Error sending newsletter:", error);
      res.status(500).json({ message: "Failed to send newsletter" });
    }
  });

  app.post('/api/newsletters/:id/schedule', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { scheduledFor } = req.body;
      const userId = req.user.claims.sub;
      
      const newsletter = await storage.getNewsletter(id);
      if (!newsletter) {
        return res.status(404).json({ message: "Newsletter not found" });
      }
      
      if (newsletter.userId !== userId) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to schedule this newsletter" });
      }
      
      await storage.updateNewsletter(id, {
        status: 'scheduled',
        scheduledFor: new Date(scheduledFor),
      });

      res.json({ success: true, message: "Newsletter scheduled successfully" });
    } catch (error) {
      console.error("Error scheduling newsletter:", error);
      res.status(500).json({ message: "Failed to schedule newsletter" });
    }
  });

  app.get('/api/newsletters/:id/preview', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const newsletter = await storage.getNewsletter(id);
      
      if (!newsletter) {
        return res.status(404).json({ message: "Newsletter not found" });
      }
      
      if (newsletter.userId !== userId) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to view this newsletter" });
      }

      const news = await storage.getNewsByIds(newsletter.selectedNewsIds);
      const html = previewEmail(newsletter.subject, news);
      
      res.setHeader('Content-Type', 'text/html');
      res.send(html);
    } catch (error) {
      console.error("Error generating preview:", error);
      res.status(500).json({ message: "Failed to generate preview" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
