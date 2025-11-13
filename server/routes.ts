import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertTransactionSchema, insertGoalSchema, insertAlertSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  // Simple session store (in-memory for demo)
  const sessions = new Map<string, string>(); // sessionId -> userId

  // Session validation middleware
  const requireAuth = (req: any, res: any, next: any) => {
    const sessionId = req.cookies?.sessionId;
    if (!sessionId || !sessions.has(sessionId)) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    req.userId = sessions.get(sessionId);
    next();
  };

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Create session
      const sessionId = Math.random().toString(36).substring(7);
      sessions.set(sessionId, user.id);
      
      // Set cookie (in production use httpOnly secure cookies)
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });

      return res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      return res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      const sessionId = req.cookies?.sessionId;
      
      if (!sessionId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const userId = sessions.get(sessionId);
      if (!userId) {
        return res.status(401).json({ error: "Invalid session" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      return res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      return res.status(401).json({ error: "Not authenticated" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    const sessionId = req.cookies?.sessionId;
    if (sessionId) {
      sessions.delete(sessionId);
    }
    res.clearCookie('sessionId');
    return res.json({ message: "Logged out successfully" });
  });

  // User summary route
  app.get("/api/user/summary", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const summary = await storage.getUserSummary(userId);
      return res.json(summary);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch summary" });
    }
  });

  // Transaction routes
  app.get("/api/transactions", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const category = req.query.category as string;
      const search = req.query.search as string;
      
      const offset = (page - 1) * limit;
      
      const result = await storage.getTransactions(userId, {
        category: category !== "all" ? category : undefined,
        search,
        limit,
        offset,
      });

      return res.json(result);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.put("/api/transactions/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { category, notes } = req.body;
      
      if (!category) {
        return res.status(400).json({ error: "Category is required" });
      }
      
      const updated = await storage.updateTransaction(id, { category, notes });
      return res.json({ transaction: updated });
    } catch (error) {
      return res.status(404).json({ error: "Transaction not found" });
    }
  });

  // Goal routes
  app.get("/api/goals", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const goals = await storage.getGoals(userId);
      return res.json(goals);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const goalData = insertGoalSchema.parse({ ...req.body, userId });
      const goal = await storage.createGoal(goalData);
      return res.status(201).json(goal);
    } catch (error) {
      console.error("Create goal error:", error);
      return res.status(400).json({ error: "Invalid goal data" });
    }
  });

  app.put("/api/goals/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertGoalSchema.partial().parse(req.body);
      const updated = await storage.updateGoal(id, validatedData);
      return res.json(updated);
    } catch (error) {
      return res.status(404).json({ error: "Goal not found" });
    }
  });

  app.delete("/api/goals/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteGoal(id);
      return res.status(204).send();
    } catch (error) {
      return res.status(404).json({ error: "Goal not found" });
    }
  });

  // Alert routes
  app.get("/api/alerts", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const alerts = await storage.getAlerts(userId);
      return res.json(alerts);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  app.put("/api/alerts/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertAlertSchema.partial().parse(req.body);
      const updated = await storage.updateAlert(id, validatedData);
      return res.json(updated);
    } catch (error) {
      return res.status(404).json({ error: "Alert not found" });
    }
  });

  // Predictions route
  app.get("/api/predictions", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const predictions = await storage.getPredictions(userId);
      return res.json(predictions);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch predictions" });
    }
  });

  // Admin routes
  app.post("/api/admin/reset", requireAuth, async (req, res) => {
    try {
      await storage.resetData();
      return res.json({ message: "Data reset successfully" });
    } catch (error) {
      return res.status(500).json({ error: "Failed to reset data" });
    }
  });

  // Plaid integration stub
  app.post("/api/integrations/plaid", async (req, res) => {
    // TODO: Implement Plaid integration
    // 1. Create link token
    // 2. Exchange public token for access token
    // 3. Fetch and store transactions
    return res.json({
      message: "Plaid integration stub - implement with Plaid SDK",
    });
  });

  const httpServer = createServer(app);

  return httpServer;
}
