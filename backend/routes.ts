import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { MongoStorage } from "./storage-mongodb";
import { UploadModel } from "./mongodb";
import { loginSchema, insertTransactionSchema, insertGoalSchema, insertAlertSchema } from "@shared/schema";
import multer from "multer";
import { extractTransactionsFromImage, analyzeSpending } from "./ocr-service";
import { getMutualFundRecommendations, getRecommendationReason, mutualFundDatabase } from "./mutual-funds-service";
import { plaidClient } from "./plaid";
import { CountryCode, Products } from "plaid";
import path from "path";
import fs from "fs/promises";

// Use MongoDB storage if MONGODB_URI is set, otherwise use in-memory storage
const useMongoDB = !!process.env.MONGODB_URI;
const activeStorage = useMongoDB ? new MongoStorage() : storage;

// Initialize MongoDB with demo data if using MongoDB
if (useMongoDB && activeStorage instanceof MongoStorage) {
  activeStorage.seedDemoData().catch((err) => {
    console.error("Failed to seed demo data:", err);
  });
}

// Configure multer for image uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only images (JPEG, PNG) and PDF files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  // Authentication routes
  // Simple session store (in-memory for demo)
  const sessions = new Map<string, string>(); // sessionId -> userId

  // Session validation middleware
  const requireAuth = (req: any, res: any, next: any) => {
    const sessionId = req.cookies?.sessionId;
    console.log(`🔐 Auth check - sessionId from cookies: ${sessionId}`);
    console.log(`📋 Active sessions: ${sessions.size}`);
    
    if (!sessionId) {
      console.log(`❌ No sessionId in cookies`);
      return res.status(401).json({ error: "Not authenticated - no session" });
    }
    
    if (!sessions.has(sessionId)) {
      console.log(`❌ sessionId not found in sessions map: ${sessionId}`);
      console.log(`📋 Available sessions: ${Array.from(sessions.keys()).join(", ")}`);
      return res.status(401).json({ error: "Not authenticated - invalid session" });
    }
    
    req.userId = sessions.get(sessionId);
    console.log(`✅ User authenticated with ID: ${req.userId}`);
    next();
  };

  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { username, password, email, name, phoneNumber, panNumber } = req.body;

      if (!username || !password || !email || !phoneNumber || !panNumber) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Validate username length
      if (username.length < 3) {
        return res.status(400).json({ error: "Username must be at least 3 characters" });
      }

      // Check if user already exists
      const existingUser = await activeStorage.getUserByUsername(username);
      if (existingUser) {
        return res.status(409).json({ error: "Username already exists" });
      }

      // Create new user
      const newUser = await activeStorage.createUser({
        username,
        password,
        email,
        name: name || username,
        phoneNumber,
        panNumber,
      });

      // Seed mock data for the new user
      await activeStorage.seedUserData(newUser.id);

      // Create session
      const sessionId = Math.random().toString(36).substring(7);
      sessions.set(sessionId, newUser.id);
      console.log(`✅ Signup - Created session: ${sessionId} for user: ${newUser.id}`);

      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
      });
      console.log(`🍪 Signup - Set sessionId cookie: ${sessionId}`);

      return res.status(201).json({ user: { ...newUser, password: undefined } });
    } catch (error) {
      console.error("Signup error:", error);
      const errorMessage = error instanceof Error ? error.message : "Signup failed";
      return res.status(400).json({ error: errorMessage });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await activeStorage.getUserByUsername(username);
      
      if (!user) {
        console.warn(`User "${username}" not found. Available users:`, { username, password });
        return res.status(401).json({ error: "Invalid credentials" });
      }

      if (user.password !== password) {
        console.warn(`Password mismatch for "${username}". Expected: ${user.password}, Got: ${password}`);
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Create session
      const sessionId = Math.random().toString(36).substring(7);
      sessions.set(sessionId, user.id);
      console.log(`✅ Login - Created session: ${sessionId} for user: ${user.id}`);
      
      // Set cookie (in production use httpOnly secure cookies)
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });
      console.log(`🍪 Login - Set sessionId cookie: ${sessionId}`);

      return res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Login error:", error);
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

      const user = await activeStorage.getUser(userId);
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
      const summary = await activeStorage.getUserSummary(userId);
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
      
      const result = await activeStorage.getTransactions(userId, {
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

  app.post("/api/transactions", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const transactionData = insertTransactionSchema.parse({ ...req.body, userId });
      const transaction = await activeStorage.createTransaction(transactionData);
      return res.status(201).json(transaction);
    } catch (error) {
      console.error("Create transaction error:", error);
      return res.status(400).json({ error: "Invalid transaction data" });
    }
  });

  app.put("/api/transactions/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { category, notes } = req.body;
      
      if (!category) {
        return res.status(400).json({ error: "Category is required" });
      }
      
      const updated = await activeStorage.updateTransaction(id, { category, notes });
      return res.json({ transaction: updated });
    } catch (error) {
      return res.status(404).json({ error: "Transaction not found" });
    }
  });

  app.delete("/api/transactions/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await activeStorage.deleteTransaction(id);
      return res.status(204).send();
    } catch (error) {
      return res.status(404).json({ error: "Transaction not found" });
    }
  });

  // Goal routes
  app.get("/api/goals", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const goals = await activeStorage.getGoals(userId);
      return res.json(goals);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const goalData = insertGoalSchema.parse({ ...req.body, userId });
      const goal = await activeStorage.createGoal(goalData);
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
      const updated = await activeStorage.updateGoal(id, validatedData);
      return res.json(updated);
    } catch (error) {
      return res.status(404).json({ error: "Goal not found" });
    }
  });

  app.delete("/api/goals/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await activeStorage.deleteGoal(id);
      return res.status(204).send();
    } catch (error) {
      return res.status(404).json({ error: "Goal not found" });
    }
  });

  // Alert routes
  app.get("/api/alerts", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const alerts = await activeStorage.getAlerts(userId);
      return res.json(alerts);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  app.put("/api/alerts/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertAlertSchema.partial().parse(req.body);
      const updated = await activeStorage.updateAlert(id, validatedData);
      return res.json(updated);
    } catch (error) {
      return res.status(404).json({ error: "Alert not found" });
    }
  });

  // Predictions route
  app.get("/api/predictions", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const predictions = await activeStorage.getPredictions(userId);
      return res.json(predictions);
    } catch (error) {
      return res.status(500).json({ error: "Failed to fetch predictions" });
    }
  });

  // Image upload and OCR route
  const uploadHandler = (req: any, res: any, next: any) => {
    upload.single("image")(req, res, (err: any) => {
      if (err) {
        console.error("Multer error:", err);
        return res.status(400).json({ 
          error: "File upload error", 
          details: err.message 
        });
      }
      next();
    });
  };

  app.post("/api/transactions/upload-passbook", requireAuth, uploadHandler, async (req: any, res) => {
    let uploadRecordId: string | undefined;
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file uploaded" });
      }

      const userId = req.userId;
      const imagePath = req.file.path;

      if (useMongoDB) {
        try {
          const fileBuffer = await fs.readFile(imagePath);
          const uploadDoc = await UploadModel.create({
            userId,
            filename: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size,
            data: fileBuffer,
            status: "processing",
          });
          uploadRecordId = uploadDoc._id.toString();
        } catch (err) {
          console.error("Failed to persist uploaded file:", err);
        }
      }

      // Extract transactions from image using OCR
      const extractedTransactions = await extractTransactionsFromImage(imagePath, req.file.mimetype);
      console.log(`📊 Extracted ${extractedTransactions.length} transactions from image`);

      // Filter transactions (removed 3-month restriction for better UX with old statements)
      const validTransactions = extractedTransactions.filter(
        t => {
          // Basic validation: must have a valid date and amount
          const isValid = !isNaN(t.date.getTime()) && t.amount > 0;
          console.log(`📅 Transaction date: ${t.date.toISOString()} | Valid: ${isValid} | Amount: ${t.amount} | Desc: ${t.description}`);
          return isValid;
        }
      );
      
      console.log(`✅ ${validTransactions.length} transactions valid for import`);

      // Save transactions to database
      const savedTransactions = [];
      for (const transaction of validTransactions) {
        try {
          console.log(`💾 Saving transaction: ${transaction.description} - ${transaction.amount}`);
          const saved = await activeStorage.createTransaction({
            userId,
            date: transaction.date,
            description: transaction.description,
            amount: transaction.amount.toFixed(2),
            category: transaction.category || "Shopping",
            type: transaction.type,
            notes: "Imported from passbook",
          });
          savedTransactions.push(saved);
          console.log(`✅ Transaction saved successfully`);
        } catch (error) {
          console.error("❌ Failed to save transaction:", error);
        }
      }

      if (uploadRecordId) {
        await UploadModel.findByIdAndUpdate(uploadRecordId, {
          status: "processed",
          extractedTransactions: extractedTransactions.length,
          importedTransactions: savedTransactions.length,
          processedAt: new Date(),
        }).catch((err) => console.error("Failed to update upload record:", err));
      }

      // Clean up uploaded file
      await fs.unlink(imagePath).catch(() => {});

      return res.json({
        success: true,
        message: `Successfully imported ${savedTransactions.length} transactions`,
        transactions: savedTransactions,
        extracted: extractedTransactions.length,
        imported: savedTransactions.length,
      });
    } catch (error: any) {
      console.error("Upload error:", error);
      if (uploadRecordId) {
        await UploadModel.findByIdAndUpdate(uploadRecordId, {
          status: "failed",
          error: error.message,
          processedAt: new Date(),
        }).catch(() => {});
      }

      // Clean up file on error
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => {});
      }
      return res.status(500).json({ 
        error: "Failed to process image",
        details: error.message 
      });
    }
  });

  // Spending analysis endpoint
  app.get("/api/analytics/spending-analysis", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      const months = parseInt(req.query.months as string) || 3;

      // Get transactions from past N months
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - months);

      const { transactions } = await activeStorage.getTransactions(userId, {
        limit: 1000, // Get all transactions
      });

      // Filter to date range
      const filteredTransactions = transactions.filter(
        t => new Date(t.date) >= startDate
      );

      const analysis = analyzeSpending(filteredTransactions);

      return res.json({
        period: `Past ${months} months`,
        startDate,
        endDate: new Date(),
        transactionCount: filteredTransactions.length,
        ...analysis,
      });
    } catch (error) {
      console.error("Analysis error:", error);
      return res.status(500).json({ error: "Failed to analyze spending" });
    }
  });

  // Plaid integration
  app.post("/api/plaid/create_link_token", requireAuth, async (req: any, res) => {
    try {
      const userId = req.userId;
      
      // Ensure PLAID_CLIENT_ID and PLAID_SECRET are set
      if (!process.env.PLAID_CLIENT_ID || !process.env.PLAID_SECRET) {
        console.warn("Plaid credentials not set");
        return res.status(500).json({ error: "Plaid integration not configured" });
      }

      const request = {
        user: {
          client_user_id: userId.toString(),
        },
        client_name: 'WealthPilot',
        products: [Products.Transactions],
        country_codes: [CountryCode.Us],
        language: 'en',
      };

      const createTokenResponse = await plaidClient.linkTokenCreate(request);
      res.json(createTokenResponse.data);
    } catch (error) {
      console.error("Error creating link token:", error);
      res.status(500).json({ error: "Failed to create link token" });
    }
  });

  app.post("/api/plaid/exchange_public_token", requireAuth, async (req: any, res) => {
    try {
      const { public_token } = req.body;
      const response = await plaidClient.itemPublicTokenExchange({
        public_token,
      });
      
      const accessToken = response.data.access_token;
      const itemId = response.data.item_id;
      
      // In a real app, store accessToken and itemId in the database associated with the user
      // For this demo, we'll just log it and maybe fetch some initial transactions
      
      console.log(`✅ Plaid connected for user ${req.userId}. Item ID: ${itemId}`);

      res.json({ public_token_exchange: "complete", item_id: itemId });
    } catch (error) {
      console.error("Error exchanging public token:", error);
      res.status(500).json({ error: "Failed to exchange public token" });
    }
  });

  // Mutual Fund Recommendations endpoints
  app.get("/api/mutual-funds/recommendations", requireAuth, async (req, res) => {
    try {
      const userId = (req as any).userId;
      const user = await activeStorage.getUser(userId);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get user's transactions for analysis
      const { transactions } = await activeStorage.getTransactions(userId, {
        from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
      });

      // Calculate monthly income and expense
      const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const monthlyIncome = income || 50000; // Default if no income recorded
      const monthlyExpense = expense || 30000; // Default if no expense recorded
      const savings = monthlyIncome - monthlyExpense;

      const riskTolerance = (req.query.riskTolerance as string) || "medium";

      const recommendations = await getMutualFundRecommendations(
        monthlyIncome,
        monthlyExpense,
        riskTolerance as "low" | "medium" | "high"
      );

      const reason = getRecommendationReason(monthlyIncome, monthlyExpense, savings);

      return res.json({
        recommendations,
        analysis: {
          monthlyIncome,
          monthlyExpense,
          monthlySavings: savings,
          savingsRate: ((savings / monthlyIncome) * 100).toFixed(2) + "%",
        },
        reason,
      });
    } catch (error) {
      console.error("Mutual fund recommendations error:", error);
      return res.status(500).json({ error: "Failed to get recommendations" });
    }
  });

  app.get("/api/mutual-funds/all", async (req, res) => {
    try {
      return res.json({
        funds: mutualFundDatabase,
        total: mutualFundDatabase.length,
      });
    } catch (error) {
      console.error("Get all funds error:", error);
      return res.status(500).json({ error: "Failed to get funds" });
    }
  });

  app.get("/api/mutual-funds/:id", async (req, res) => {
    try {
      const fund = mutualFundDatabase.find(f => f.id === req.params.id);

      if (!fund) {
        return res.status(404).json({ error: "Fund not found" });
      }

      return res.json(fund);
    } catch (error) {
      console.error("Get fund error:", error);
      return res.status(500).json({ error: "Failed to get fund" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
