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
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(
    id: string,
    data: Partial<InsertTransaction>
  ): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private transactions: Map<string, Transaction>;
  private goals: Map<string, Goal>;
  private alerts: Map<string, Alert>;

  constructor() {
    this.users = new Map();
    this.transactions = new Map();
    this.goals = new Map();
    this.alerts = new Map();
    this.seedData();
  }

  private seedData() {
    // Create placeholder user record; backend authentication to be implemented later
    const demoUser: User = {
      id: "demo-user-id",
      username: "gaganbob",
      password: "gaganbob@123",
      email: "gaganbob@example.com",
      name: "Gagan Bob",
      phoneNumber: "1234567890",
      panNumber: "ABCDE1234F",
      createdAt: new Date(),
    };
    this.users.set(demoUser.id, demoUser);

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
      Shopping: [
        "Amazon Purchase",
        "Target",
        "Best Buy",
        "Online Shopping",
      ],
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
    for (let i = 0; i < 25; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const isIncome = category === "Income";
      const amount = isIncome
        ? (Math.random() * 3000 + 2000).toFixed(2)
        : (Math.random() * 200 + 10).toFixed(2);

      const transaction: Transaction = {
        id: randomUUID(),
        userId: demoUser.id,
        date: new Date(now.getTime() - Math.random() * 90 * 24 * 60 * 60 * 1000),
        description:
          descriptions[category][
            Math.floor(Math.random() * descriptions[category].length)
          ],
        amount,
        category,
        type: isIncome ? "income" : "expense",
        notes: Math.random() > 0.7 ? "Monthly payment" : null,
        createdAt: new Date(),
      };
      this.transactions.set(transaction.id, transaction);
    }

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

    goalData.forEach((data) => {
      const goal: Goal = {
        id: randomUUID(),
        userId: demoUser.id,
        ...data,
        deadline: data.deadline ?? null,
        status: "active",
        createdAt: new Date(),
      };
      this.goals.set(goal.id, goal);
    });

    // Seed alerts
    const alertData = [
      {
        type: "budget",
        title: "Budget Alert",
        message: "You've spent 85% of your monthly budget for Food & Dining.",
        severity: "warning",
        isRead: false,
      },
      {
        type: "goal",
        title: "Goal Progress",
        message:
          "Great job! You're 65% towards your Emergency Fund goal.",
        severity: "success",
        isRead: false,
      },
      {
        type: "prediction",
        title: "AI Prediction",
        message:
          "Based on your spending patterns, you may exceed your budget next month.",
        severity: "info",
        isRead: true,
      },
      {
        type: "transaction",
        title: "Large Transaction",
        message: "A large transaction of $850 was detected in Shopping category.",
        severity: "info",
        isRead: false,
      },
      {
        type: "goal",
        title: "Goal Deadline Approaching",
        message: "Your 'New Laptop' goal deadline is in 60 days.",
        severity: "warning",
        isRead: true,
      },
    ];

    alertData.forEach((data) => {
      const alert: Alert = {
        id: randomUUID(),
        userId: demoUser.id,
        ...data,
        createdAt: new Date(
          now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000
        ),
      };
      this.alerts.set(alert.id, alert);
    });
  }

  async resetData(): Promise<void> {
    // Clear all data
    this.transactions.clear();
    this.goals.clear();
    this.alerts.clear();
    // Don't clear users, just reseed transactional data
    this.seedData();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async seedUserData(userId: string): Promise<void> {
    // Seed mock transactions for new user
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
      Shopping: [
        "Amazon Purchase",
        "Target",
        "Best Buy",
        "Online Shopping",
      ],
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
    
    // Create 15 transactions
    for (let i = 0; i < 15; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const isIncome = category === "Income";
      const amount = isIncome
        ? (Math.random() * 3000 + 2000).toFixed(2)
        : (Math.random() * 200 + 10).toFixed(2);

      const transaction: Transaction = {
        id: randomUUID(),
        userId,
        date: new Date(now.getTime() - Math.random() * 90 * 24 * 60 * 60 * 1000),
        description:
          descriptions[category][
            Math.floor(Math.random() * descriptions[category].length)
          ],
        amount,
        category,
        type: isIncome ? "income" : "expense",
        notes: Math.random() > 0.7 ? "Monthly payment" : null,
        createdAt: new Date(),
      };
      this.transactions.set(transaction.id, transaction);
    }

    // Create 3 goals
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

    goalData.forEach((data) => {
      const goal: Goal = {
        id: randomUUID(),
        userId,
        ...data,
        deadline: data.deadline ?? null,
        status: "active",
        createdAt: new Date(),
      };
      this.goals.set(goal.id, goal);
    });

    // Create 3 alerts
    const alertData = [
      {
        type: "budget",
        title: "Budget Alert",
        message: "You've spent 75% of your monthly budget for Food & Dining.",
        severity: "warning",
        isRead: false,
      },
      {
        type: "goal",
        title: "Goal Progress",
        message:
          "Great job! You're 65% towards your Emergency Fund goal.",
        severity: "success",
        isRead: false,
      },
      {
        type: "prediction",
        title: "AI Prediction",
        message:
          "Based on your spending patterns, you may exceed your budget next month.",
        severity: "info",
        isRead: false,
      },
    ];

    alertData.forEach((data) => {
      const alert: Alert = {
        id: randomUUID(),
        userId,
        ...data,
        createdAt: new Date(
          now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000
        ),
      };
      this.alerts.set(alert.id, alert);
    });
  }

  // Transaction methods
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
    let filtered = Array.from(this.transactions.values()).filter(
      (t) => t.userId === userId
    );

    if (filters?.category && filters.category !== "all") {
      filtered = filtered.filter((t) => t.category === filters.category);
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.description.toLowerCase().includes(search) ||
          t.category.toLowerCase().includes(search)
      );
    }

    if (filters?.from) {
      filtered = filtered.filter((t) => new Date(t.date) >= filters.from!);
    }

    if (filters?.to) {
      filtered = filtered.filter((t) => new Date(t.date) <= filters.to!);
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const total = filtered.length;
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 10;
    const transactions = filtered.slice(offset, offset + limit);

    return { transactions, total };
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      createdAt: new Date(),
      notes: insertTransaction.notes ?? null,
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async updateTransaction(
    id: string,
    data: Partial<InsertTransaction>
  ): Promise<Transaction> {
    const transaction = this.transactions.get(id);
    if (!transaction) {
      throw new Error("Transaction not found");
    }
    const updated = { ...transaction, ...data };
    this.transactions.set(id, updated);
    return updated;
  }

  async deleteTransaction(id: string): Promise<void> {
    if (!this.transactions.has(id)) {
      throw new Error("Transaction not found");
    }
    this.transactions.delete(id);
  }

  // Goal methods
  async getGoals(userId: string): Promise<Goal[]> {
    return Array.from(this.goals.values())
      .filter((g) => g.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    return this.goals.get(id);
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const id = randomUUID();
    const goal: Goal = {
      ...insertGoal,
      id,
      currentAmount: insertGoal.currentAmount || "0",
      status: "active",
      createdAt: new Date(),
      deadline: insertGoal.deadline ?? null,
    };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, data: Partial<InsertGoal>): Promise<Goal> {
    const goal = this.goals.get(id);
    if (!goal) {
      throw new Error("Goal not found");
    }
    const updated = { ...goal, ...data };
    this.goals.set(id, updated);
    return updated;
  }

  async deleteGoal(id: string): Promise<void> {
    this.goals.delete(id);
  }

  // Alert methods
  async getAlerts(userId: string): Promise<Alert[]> {
    return Array.from(this.alerts.values())
      .filter((a) => a.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getAlert(id: string): Promise<Alert | undefined> {
    return this.alerts.get(id);
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = randomUUID();
    const alert: Alert = {
      ...insertAlert,
      id,
      isRead: false,
      createdAt: new Date(),
    };
    this.alerts.set(id, alert);
    return alert;
  }

  async updateAlert(id: string, data: Partial<InsertAlert>): Promise<Alert> {
    const alert = this.alerts.get(id);
    if (!alert) {
      throw new Error("Alert not found");
    }
    const updated = { ...alert, ...data };
    this.alerts.set(id, updated);
    return updated;
  }

  // Summary and predictions
  async getUserSummary(userId: string): Promise<UserSummary> {
    const transactions = Array.from(this.transactions.values()).filter(
      (t) => t.userId === userId
    );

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
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      labels.push(
        date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
      );

      const monthTransactions = transactions.filter((t) => {
        const tDate = new Date(t.date);
        return tDate >= date && tDate <= monthEnd && t.type === "expense";
      });

      const spending = monthTransactions.reduce(
        (sum, t) => sum + parseFloat(t.amount),
        0
      );
      values.push(Math.round(spending));
    }

    // Simple AI prediction based on average spending
    const avgSpending = values.reduce((a, b) => a + b, 0) / values.length;
    const nextMonthEstimate = Math.round(avgSpending * 1.05); // 5% increase prediction

    return {
      balance: Math.round(balance),
      monthSpend: Math.round(monthSpend),
      monthIncome: Math.round(monthIncome),
      savingsRate: Math.round(savingsRate * 10) / 10,
      nextMonthEstimate,
      trend: { labels, values },
    };
  }

  async getPredictions(userId: string): Promise<Prediction[]> {
    const summary = await this.getUserSummary(userId);
    const predictions: Prediction[] = [];

    const now = new Date();
    for (let i = 1; i <= 3; i++) {
      const month = new Date(now.getFullYear(), now.getMonth() + i, 1);
      predictions.push({
        month: month.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }),
        estimatedSpending: Math.round(
          summary.nextMonthEstimate * (1 + Math.random() * 0.1 - 0.05)
        ),
        confidence: Math.round(85 - i * 5),
      });
    }

    return predictions;
  }
}

export const storage = new MemStorage();
