import {
  type User,
  type InsertUser,
  type Transaction,
  type InsertTransaction,
  type Goal,
  type InsertGoal,
  type Alert,
  type InsertAlert,
  type UserSummary,
  type Prediction,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { UserModel, TransactionModel, GoalModel, AlertModel } from "./mongodb";
import { linearRegression, standardDeviation } from "simple-statistics";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  seedUserData(userId: string): Promise<void>;

  // Transaction methods
  getTransactions(
    userId: string,
    filters?: {
      category?: string;
      search?: string;
      from?: Date;
      to?: Date;
      limit?: number;
      offset?: number;
    }
  ): Promise<{ transactions: Transaction[]; total: number }>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  updateTransaction(
    id: string,
    data: Partial<InsertTransaction>
  ): Promise<Transaction>;

  // Goal methods
  getGoals(userId: string): Promise<Goal[]>;
  getGoal(id: string): Promise<Goal | undefined>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, data: Partial<InsertGoal>): Promise<Goal>;
  deleteGoal(id: string): Promise<void>;

  // Alert methods
  getAlerts(userId: string): Promise<Alert[]>;
  getAlert(id: string): Promise<Alert | undefined>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  updateAlert(id: string, data: Partial<InsertAlert>): Promise<Alert>;

  // Summary and predictions
  getUserSummary(userId: string): Promise<UserSummary>;
  getPredictions(userId: string): Promise<Prediction[]>;

  // Admin
  resetData(): Promise<void>;
}

export class MongoStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const user = await UserModel.findById(id);
    return user ? this.mapUserToType(user) : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const user = await UserModel.findOne({ username });
    return user ? this.mapUserToType(user) : undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user = new UserModel({
      ...insertUser,
      createdAt: new Date(),
    });
    await user.save();
    return this.mapUserToType(user);
  }

  // Transaction methods
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const transaction = new TransactionModel({
      ...insertTransaction,
      createdAt: new Date(),
    });
    await transaction.save();
    return this.mapTransactionToType(transaction);
  }

  async getTransactions(
    userId: string,
    filters?: {
      category?: string;
      search?: string;
      from?: Date;
      to?: Date;
      limit?: number;
      offset?: number;
    }
  ): Promise<{ transactions: Transaction[]; total: number }> {
    const query: any = { userId };

    if (filters?.category && filters.category !== "all") {
      if (filters.category === "UPI") {
        // Special filter for UPI transactions
        query.description = { $regex: "UPI|POS", $options: "i" };
      } else {
        query.category = filters.category;
      }
    }

    if (filters?.search) {
      query.$or = [
        { description: { $regex: filters.search, $options: "i" } },
        { category: { $regex: filters.search, $options: "i" } },
      ];
    }

    if (filters?.from) {
      query.date = { ...query.date, $gte: filters.from };
    }

    if (filters?.to) {
      query.date = { ...query.date, $lte: filters.to };
    }

    const total = await TransactionModel.countDocuments(query);
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 10;

    const transactions = await TransactionModel.find(query)
      .sort({ date: -1 })
      .skip(offset)
      .limit(limit);

    return {
      transactions: transactions.map(this.mapTransactionToType),
      total,
    };
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const transaction = await TransactionModel.findById(id);
    return transaction ? this.mapTransactionToType(transaction) : undefined;
  }

  async updateTransaction(
    id: string,
    data: Partial<InsertTransaction>
  ): Promise<Transaction> {
    const transaction = await TransactionModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true }
    );
    if (!transaction) {
      throw new Error("Transaction not found");
    }
    return this.mapTransactionToType(transaction);
  }

  async deleteTransaction(id: string): Promise<void> {
    const result = await TransactionModel.findByIdAndDelete(id);
    if (!result) {
      throw new Error("Transaction not found");
    }
  }

  // Goal methods
  async getGoals(userId: string): Promise<Goal[]> {
    const goals = await GoalModel.find({ userId }).sort({ createdAt: -1 });
    return goals.map(this.mapGoalToType);
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    const goal = await GoalModel.findById(id);
    return goal ? this.mapGoalToType(goal) : undefined;
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const goal = new GoalModel({
      ...insertGoal,
      currentAmount: insertGoal.currentAmount || "0",
      status: "active",
      createdAt: new Date(),
    });
    await goal.save();
    return this.mapGoalToType(goal);
  }

  async updateGoal(id: string, data: Partial<InsertGoal>): Promise<Goal> {
    const goal = await GoalModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true }
    );
    if (!goal) {
      throw new Error("Goal not found");
    }
    return this.mapGoalToType(goal);
  }

  async deleteGoal(id: string): Promise<void> {
    const result = await GoalModel.findByIdAndDelete(id);
    if (!result) {
      throw new Error("Goal not found");
    }
  }

  // Alert methods
  async getAlerts(userId: string): Promise<Alert[]> {
    const alerts = await AlertModel.find({ userId }).sort({ createdAt: -1 });
    return alerts.map(this.mapAlertToType);
  }

  async getAlert(id: string): Promise<Alert | undefined> {
    const alert = await AlertModel.findById(id);
    return alert ? this.mapAlertToType(alert) : undefined;
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const alert = new AlertModel({
      ...insertAlert,
      isRead: false,
      createdAt: new Date(),
    });
    await alert.save();
    return this.mapAlertToType(alert);
  }

  async updateAlert(id: string, data: Partial<InsertAlert>): Promise<Alert> {
    const alert = await AlertModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true }
    );
    if (!alert) {
      throw new Error("Alert not found");
    }
    return this.mapAlertToType(alert);
  }

  // Summary and predictions using LINEAR REGRESSION algorithm
  async getUserSummary(userId: string): Promise<UserSummary> {
    const transactions = await TransactionModel.find({ userId });

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthTransactions = transactions.filter(
      (t) => new Date(t.date) >= thisMonthStart
    );

    const monthSpend = thisMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const monthIncome = thisMonthTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const balance = transactions.reduce((sum, t) => {
      return t.type === "income"
        ? sum + parseFloat(t.amount)
        : sum - parseFloat(t.amount);
    }, 0);

    const savingsRate = monthIncome > 0
      ? ((monthIncome - monthSpend) / monthIncome) * 100
      : 0;

    // Generate trend data for last 6 months
    const labels: string[] = [];
    const values: number[] = [];
    const incomeValues: number[] = [];
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      labels.push(
        date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
      );

      const monthTransactions = transactions.filter((t) => {
        const tDate = new Date(t.date);
        return tDate >= date && tDate <= monthEnd;
      });

      const spending = monthTransactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        
      const income = monthTransactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      values.push(Math.round(spending));
      incomeValues.push(Math.round(income));
    }

    // LINEAR REGRESSION Algorithm for prediction
    // Using simple-statistics linear regression
    let nextMonthEstimate: number;
    
    if (values.length >= 2) {
      // Prepare data points: x = month index, y = spending value
      const dataPoints: [number, number][] = values.map((value, index) => [
        index,
        value,
      ]);

      try {
        // Calculate linear regression
        const regression = linearRegression(dataPoints);
        
        // Predict next month (month index 6)
        const predictedValue = regression.m * 6 + regression.b;
        nextMonthEstimate = Math.max(0, Math.round(predictedValue));
      } catch (error) {
        // Fallback to average if regression fails
        const avgSpending = values.reduce((a, b) => a + b, 0) / values.length;
        nextMonthEstimate = Math.round(avgSpending * 1.05);
      }
    } else {
      // Not enough data, use simple average
      const avgSpending = values.length > 0 
        ? values.reduce((a, b) => a + b, 0) / values.length 
        : 0;
      nextMonthEstimate = Math.round(avgSpending * 1.05);
    }

    return {
      balance: Math.round(balance),
      monthSpend: Math.round(monthSpend),
      monthIncome: Math.round(monthIncome),
      savingsRate: Math.round(savingsRate * 10) / 10,
      nextMonthEstimate,
      trend: { labels, values, incomeValues },
    };
  }

  async getPredictions(userId: string): Promise<Prediction[]> {
    const summary = await this.getUserSummary(userId);
    const predictions: Prediction[] = [];

    // Get all transactions for better prediction
    const transactions = await TransactionModel.find({ userId });

    // Get spending values for last 6 months
    const now = new Date();
    const spendingValues: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      const monthTransactions = transactions.filter((t) => {
        const tDate = new Date(t.date);
        return tDate >= date && tDate <= monthEnd && t.type === "expense";
      });
      const spending = monthTransactions.reduce(
        (sum, t) => sum + parseFloat(t.amount),
        0
      );
      spendingValues.push(spending);
    }

    // Use LINEAR REGRESSION for predictions
    const dataPoints: [number, number][] = spendingValues.map(
      (value, index) => [index, value]
    );

    let regression: { m: number; b: number } | null = null;
    if (dataPoints.length >= 2) {
      try {
        regression = linearRegression(dataPoints);
      } catch (error) {
        // Fallback handled below
      }
    }

    const nowDate = new Date();
    for (let i = 1; i <= 3; i++) {
      const month = new Date(nowDate.getFullYear(), nowDate.getMonth() + i, 1);
      
      let estimatedSpending: number;
      let confidence: number;

      if (regression) {
        // Use linear regression prediction
        const futureMonthIndex = 5 + i; // Continue from last month
        estimatedSpending = Math.max(
          0,
          Math.round(regression.m * futureMonthIndex + regression.b)
        );

        // Calculate confidence based on data variance
        const stdDev = standardDeviation(spendingValues);
        const mean = spendingValues.reduce((a, b) => a + b, 0) / spendingValues.length;
        const coefficientOfVariation = mean > 0 ? stdDev / mean : 1;
        
        // Higher variance = lower confidence
        // Confidence decreases for further predictions
        const baseConfidence = Math.max(50, 100 - coefficientOfVariation * 50);
        confidence = Math.round(baseConfidence - i * 5);
      } else {
        // Fallback: use average with growth trend
        const avgSpending = spendingValues.reduce((a, b) => a + b, 0) / spendingValues.length;
        estimatedSpending = Math.round(avgSpending * (1 + i * 0.05));
        confidence = Math.round(85 - i * 5);
      }

      predictions.push({
        month: month.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }),
        estimatedSpending,
        confidence,
      });
    }

    return predictions;
  }

  async resetData(): Promise<void> {
    // Clear all collections except users
    await TransactionModel.deleteMany({});
    await GoalModel.deleteMany({});
    await AlertModel.deleteMany({});
    
    // Seed demo data
    await this.seedDemoData();
  }

  async seedDemoData(): Promise<void> {
    // Create demo user if doesn't exist
    let demoUser = await UserModel.findOne({ username: "demo" });
    if (!demoUser) {
      demoUser = new UserModel({
        username: "demo",
        password: "demo123",
        email: "demo@wealthpilot.com",
        name: "Demo User",
        phoneNumber: "9876543210",
        panNumber: "ABCDE1234F",
        createdAt: new Date(),
      });
      await demoUser.save();
    }

    const userId = demoUser._id.toString();

    // Check if demo data already exists
    const existingTransactions = await TransactionModel.countDocuments({ userId });
    if (existingTransactions > 0) {
      return; // Data already seeded
    }

    // Seed transactions
    const categories = [
      "Food & Dining",
      "Transportation",
      "Shopping",
      "Entertainment",
      "Bills & Utilities",
      "Healthcare",
      "Income",
    ];

    const descriptions: Record<string, string[]> = {
      "Food & Dining": [
        "Whole Foods Market",
        "Starbucks Coffee",
        "Chipotle Mexican Grill",
        "Local Restaurant",
        "Grocery Store",
      ],
      Transportation: ["Uber", "Gas Station", "Metro Card", "Parking"],
      Shopping: ["Amazon Purchase", "Target", "Best Buy", "Online Shopping"],
      Entertainment: [
        "Netflix Subscription",
        "Movie Theater",
        "Concert Tickets",
        "Spotify Premium",
      ],
      "Bills & Utilities": [
        "Electric Bill",
        "Internet Service",
        "Phone Bill",
        "Water Bill",
      ],
      Healthcare: ["Pharmacy", "Doctor Visit", "Health Insurance"],
      Income: ["Salary Deposit", "Freelance Payment", "Investment Return"],
    };

    const now = new Date();
    const transactionPromises = [];
    for (let i = 0; i < 25; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const isIncome = category === "Income";
      const amount = isIncome
        ? (Math.random() * 3000 + 2000).toFixed(2)
        : (Math.random() * 200 + 10).toFixed(2);

      const transaction = new TransactionModel({
        userId,
        date: new Date(now.getTime() - Math.random() * 90 * 24 * 60 * 60 * 1000),
        description:
          descriptions[category][
            Math.floor(Math.random() * descriptions[category].length)
          ],
        amount,
        category,
        type: isIncome ? "income" : "expense",
        notes: Math.random() > 0.7 ? "Monthly payment" : undefined,
        createdAt: new Date(),
      });
      transactionPromises.push(transaction.save());
    }
    await Promise.all(transactionPromises);

    // Seed goals
    const goalData = [
      {
        name: "Emergency Fund",
        targetAmount: "10000",
        currentAmount: "6500",
        category: "Emergency Fund",
      },
      {
        name: "Summer Vacation",
        targetAmount: "5000",
        currentAmount: "2800",
        category: "Vacation",
        deadline: new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000),
      },
      {
        name: "New Laptop",
        targetAmount: "2000",
        currentAmount: "1200",
        category: "Shopping",
        deadline: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
      },
      {
        name: "Retirement Savings",
        targetAmount: "50000",
        currentAmount: "18000",
        category: "Retirement",
      },
    ];

    const goalPromises = goalData.map((data) => {
      const goal = new GoalModel({
        userId,
        ...data,
        status: "active",
        createdAt: new Date(),
      });
      return goal.save();
    });
    await Promise.all(goalPromises);

    // Seed alerts
    const alertData = [
      {
        type: "budget",
        title: "Budget Alert",
        message: "You've spent 85% of your monthly budget for Food & Dining.",
        severity: "warning",
      },
      {
        type: "goal",
        title: "Goal Progress",
        message:
          "You're 65% towards your Emergency Fund goal! Keep it up!",
        severity: "success",
      },
      {
        type: "prediction",
        title: "Spending Prediction",
        message:
          "Based on your current spending patterns, you may exceed your budget next month.",
        severity: "info",
      },
    ];

    const alertPromises = alertData.map((data) => {
      const alert = new AlertModel({
        userId,
        ...data,
        isRead: false,
        createdAt: new Date(),
      });
      return alert.save();
    });
    await Promise.all(alertPromises);
  }

  async seedUserData(userId: string): Promise<void> {
    // Check if user already has transactions
    const existingTransactions = await TransactionModel.countDocuments({ userId });
    if (existingTransactions > 0) {
      return; // Data already seeded
    }

    // Seed transactions
    const categories = [
      "Food & Dining",
      "Transportation",
      "Shopping",
      "Entertainment",
      "Bills & Utilities",
      "Healthcare",
      "Income",
    ];

    const descriptions: Record<string, string[]> = {
      "Food & Dining": [
        "Whole Foods Market",
        "Starbucks Coffee",
        "Chipotle Mexican Grill",
        "Local Restaurant",
        "Grocery Store",
      ],
      Transportation: ["Uber", "Gas Station", "Metro Card", "Parking"],
      Shopping: ["Amazon Purchase", "Target", "Best Buy", "Online Shopping"],
      Entertainment: [
        "Netflix Subscription",
        "Movie Theater",
        "Concert Tickets",
        "Spotify Premium",
      ],
      "Bills & Utilities": [
        "Electric Bill",
        "Internet Service",
        "Phone Bill",
        "Water Bill",
      ],
      Healthcare: ["Pharmacy", "Doctor Visit", "Health Insurance"],
      Income: ["Salary Deposit", "Freelance Payment", "Investment Return"],
    };

    const now = new Date();
    const transactionPromises = [];
    
    // Create 15 mock transactions
    for (let i = 0; i < 15; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const isIncome = category === "Income";
      const amount = isIncome
        ? (Math.random() * 3000 + 2000).toFixed(2)
        : (Math.random() * 200 + 10).toFixed(2);

      const transaction = new TransactionModel({
        userId,
        date: new Date(now.getTime() - Math.random() * 90 * 24 * 60 * 60 * 1000),
        description:
          descriptions[category][
            Math.floor(Math.random() * descriptions[category].length)
          ],
        amount,
        category,
        type: isIncome ? "income" : "expense",
        notes: Math.random() > 0.7 ? "Monthly payment" : undefined,
        createdAt: new Date(),
      });
      transactionPromises.push(transaction.save());
    }
    await Promise.all(transactionPromises);

    // Seed goals for new user
    const goalData = [
      {
        name: "Emergency Fund",
        targetAmount: "10000",
        currentAmount: "6500",
        category: "Emergency Fund",
      },
      {
        name: "Summer Vacation",
        targetAmount: "5000",
        currentAmount: "2800",
        category: "Vacation",
        deadline: new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000),
      },
      {
        name: "New Laptop",
        targetAmount: "2000",
        currentAmount: "1200",
        category: "Shopping",
        deadline: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
      },
    ];

    const goalPromises = goalData.map((data) => {
      const goal = new GoalModel({
        userId,
        ...data,
        status: "active",
        createdAt: new Date(),
      });
      return goal.save();
    });
    await Promise.all(goalPromises);
  }
  private mapUserToType(doc: any): User {
    return {
      id: doc._id.toString(),
      username: doc.username,
      password: doc.password,
      email: doc.email,
      name: doc.name,
      phoneNumber: doc.phoneNumber,
      panNumber: doc.panNumber,
      createdAt: doc.createdAt,
    };
  }

  private mapTransactionToType(doc: any): Transaction {
    return {
      id: doc._id.toString(),
      userId: doc.userId,
      date: doc.date,
      description: doc.description,
      amount: doc.amount,
      category: doc.category,
      type: doc.type,
      notes: doc.notes,
      createdAt: doc.createdAt,
    };
  }

  private mapGoalToType(doc: any): Goal {
    return {
      id: doc._id.toString(),
      userId: doc.userId,
      name: doc.name,
      targetAmount: doc.targetAmount,
      currentAmount: doc.currentAmount,
      deadline: doc.deadline,
      category: doc.category,
      status: doc.status,
      createdAt: doc.createdAt,
    };
  }

  private mapAlertToType(doc: any): Alert {
    return {
      id: doc._id.toString(),
      userId: doc.userId,
      type: doc.type,
      title: doc.title,
      message: doc.message,
      severity: doc.severity,
      isRead: doc.isRead,
      createdAt: doc.createdAt,
    };
  }
}

