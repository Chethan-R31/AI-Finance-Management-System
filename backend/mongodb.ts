import mongoose from "mongoose";

// MongoDB connection configuration
export async function connectMongoDB() {
  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/wealthpilot";
  
  try {
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    throw error;
  }
}

// MongoDB Schema Definitions
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phoneNumber: { type: String, required: true, unique: true },
  panNumber: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

const transactionSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  date: { type: Date, required: true },
  description: { type: String, required: true },
  amount: { type: String, required: true },
  category: { type: String, required: true },
  type: { type: String, required: true, enum: ["income", "expense"] },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const goalSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  targetAmount: { type: String, required: true },
  currentAmount: { type: String, required: true, default: "0" },
  deadline: { type: Date },
  category: { type: String, required: true },
  status: { type: String, required: true, default: "active", enum: ["active", "completed", "cancelled"] },
  createdAt: { type: Date, default: Date.now },
});

const alertSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  type: { type: String, required: true, enum: ["budget", "goal", "prediction", "transaction"] },
  title: { type: String, required: true },
  message: { type: String, required: true },
  severity: { type: String, required: true, enum: ["info", "warning", "error", "success"] },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const uploadSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  filename: { type: String, required: true },
  mimetype: { type: String, required: true },
  size: { type: Number, required: true },
  data: { type: Buffer, required: true },
  status: { type: String, enum: ["processing", "processed", "failed"], default: "processing" },
  extractedTransactions: { type: Number, default: 0 },
  importedTransactions: { type: Number, default: 0 },
  error: { type: String },
  processedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// Export Mongoose Models
export const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
export const TransactionModel = mongoose.models.Transaction || mongoose.model("Transaction", transactionSchema);
export const GoalModel = mongoose.models.Goal || mongoose.model("Goal", goalSchema);
export const AlertModel = mongoose.models.Alert || mongoose.model("Alert", alertSchema);
export const UploadModel = mongoose.models.Upload || mongoose.model("Upload", uploadSchema);

