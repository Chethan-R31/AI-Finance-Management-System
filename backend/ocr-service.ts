import Tesseract from "tesseract.js";
import sharp from "sharp";
import fs from "fs";
import path from "path";
import * as pdfjsLibProxy from 'pdfjs-dist/legacy/build/pdf.js';
import { fromPath } from "pdf2pic";

// Handle CommonJS/ESM import differences
const pdfjsLib = (pdfjsLibProxy as any).default || pdfjsLibProxy;

export interface ExtractedTransaction {
  date: Date;
  description: string;
  amount: number;
  type: "income" | "expense";
  category?: string;
}

async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    const data = new Uint8Array(await fs.promises.readFile(filePath));
    const loadingTask = pdfjsLib.getDocument({
      data,
      useSystemFonts: true,
    });
    const doc = await loadingTask.promise;
    let fullText = '';

    console.log(`📖 PDF loaded. Pages: ${doc.numPages}`);

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const textContent = await page.getTextContent();
      const items = textContent.items as any[];

      // Sort items by Y (descending - top to bottom) then X (ascending - left to right)
      items.sort((a, b) => {
        const yDiff = b.transform[5] - a.transform[5];
        if (Math.abs(yDiff) > 5) { // Threshold for same line
          return yDiff;
        }
        return a.transform[4] - b.transform[4];
      });

      let lastY = -1;
      let pageText = '';

      for (const item of items) {
        const y = item.transform[5];
        const text = item.str;

        if (lastY !== -1 && Math.abs(y - lastY) > 5) {
          pageText += '\n';
        } else if (lastY !== -1 && pageText.length > 0 && !pageText.endsWith(' ')) {
          pageText += ' '; // Add space between items on same line
        }

        pageText += text;
        lastY = y;
      }

      fullText += pageText + '\n\n';
    }

    return fullText;
  } catch (error) {
    console.error("Error extracting text with pdfjs-dist:", error);
    throw error;
  }
}

export async function extractTransactionsFromImage(
  imagePath: string,
  mimetype?: string
): Promise<ExtractedTransaction[]> {
  try {
    // Check if file is PDF
    // Use mimetype if available, otherwise fallback to extension
    const isPDF = (mimetype === 'application/pdf') || path.extname(imagePath).toLowerCase() === '.pdf';
    
    if (isPDF) {
      console.log("📄 Processing PDF:", imagePath);
      
      // Try pdfjs-dist to extract text with layout preservation
      try {
        const text = await extractTextFromPDF(imagePath);
        console.log("📊 Extracted text length:", text.length);
        
        // If we got meaningful text, use it
        if (text.trim().length > 50) {
          console.log("✅ Using text from pdfjs-dist");
          return parseTransactions(text);
        }
      } catch (pdfError) {
        console.warn("⚠️ pdfjs-dist failed:", pdfError instanceof Error ? pdfError.message : pdfError);
      }
      
      // If text extraction failed or was empty, convert PDF to image and use OCR
      console.log("🖼️  Converting PDF to image for OCR...");
      try {
        const outputDir = path.join(path.dirname(imagePath), 'pdf-converted');
        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }
        
        const options = {
          density: 200,
          savepath: outputDir,
          format: 'png',
          width: 1024,
          height: 1024,
        };
        
        const convert = fromPath(imagePath, options);
        const result = await convert.bulk(-1, { responseType: 'image' });
        
        if (!result || result.length === 0) {
          throw new Error("PDF conversion produced no images");
        }
        
        console.log(`✅ Converted PDF to ${result.length} page(s)`);
        
        // Process first page with OCR
        const firstPagePath = result[0].path;
        if (!firstPagePath) {
          throw new Error("PDF conversion failed to return a path");
        }
        console.log("📝 Running Tesseract OCR on PDF page...");
        
        const { data: { text: ocrText } } = await Tesseract.recognize(firstPagePath, 'eng', {
          logger: (m: any) => console.log("Tesseract:", m),
        });
        
        console.log("✅ OCR completed. Text length:", ocrText?.length || 0);
        
        // Clean up converted image
        try {
          fs.unlinkSync(firstPagePath);
        } catch (e) {
          console.warn("Could not delete temp image:", firstPagePath);
        }
        
        if (!ocrText || ocrText.trim().length === 0) {
          throw new Error("OCR extracted no text from PDF");
        }
        
        return parseTransactions(ocrText);
      } catch (conversionError) {
        console.error("❌ PDF conversion/OCR error:", conversionError instanceof Error ? conversionError.message : conversionError);
        throw conversionError;
      }
    }
    
    // Preprocess image for better OCR (for image files only)
    console.log("🖼️  Processing image:", imagePath);
    const processedImage = await sharp(imagePath)
      .greyscale()
      .normalize()
      .sharpen()
      .toBuffer();

    console.log("📝 Running Tesseract OCR on image...");
    const { data: { text } } = await Tesseract.recognize(
      processedImage,
      'eng',
      {
        logger: (m: any) => console.log("Tesseract:", m),
      }
    );

    console.log("✅ Image OCR completed. Text length:", text?.length || 0);
    
    // Parse transactions from OCR text
    const transactions = parseTransactions(text);
    console.log("📊 Parsed transactions:", transactions.length);
    return transactions;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("❌ OCR Error:", errorMsg);
    throw new Error(`Failed to extract transactions: ${errorMsg}`);
  }
}

function parseTransactions(text: string): ExtractedTransaction[] {
  const transactions: ExtractedTransaction[] = [];
  const lines = text.split('\n').filter(line => line.trim().length > 0);

  // Common date patterns
  const datePatterns = [
    /(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/g, // DD/MM/YYYY or DD-MM-YYYY
    /(\d{2,4}[-/]\d{1,2}[-/]\d{1,2})/g, // YYYY/MM/DD
    /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})/gi, // DD Mon YYYY
  ];

  // Amount patterns (looking for numbers with decimals or large numbers)
  const amountPattern = /(?:Rs\.?|INR|₹)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)/g;

  for (const line of lines) {
    let date: Date | null = null;
    let amounts: number[] = [];
    let description = line;

    // Extract date
    for (const pattern of datePatterns) {
      const dateMatch = line.match(pattern);
      if (dateMatch) {
        const parsedDate = parseDate(dateMatch[0]);
        if (parsedDate && !isNaN(parsedDate.getTime())) {
          date = parsedDate;
          description = line.replace(dateMatch[0], '').trim();
          break;
        }
      }
    }

    // Fallback Date Parsing: Look for simple DD/MM patterns if no full date found
    if (!date) {
       const simpleDateMatch = line.match(/(\d{1,2})[\/-](\d{1,2})/);
       if (simpleDateMatch) {
         const day = parseInt(simpleDateMatch[1]);
         const month = parseInt(simpleDateMatch[2]);
         if (day <= 31 && month <= 12) {
           // Assume current year or previous year depending on month
           const now = new Date();
           let year = now.getFullYear();
           if (month > now.getMonth() + 1) {
             year--; // Likely from last year
           }
           date = new Date(year, month - 1, day);
           description = line.replace(simpleDateMatch[0], '').trim();
         }
       }
    }

    // Extract amounts (including 0.00 to detect columns)
    amountPattern.lastIndex = 0;
    let amountMatch: RegExpExecArray | null;
    let allAmounts: number[] = [];
    
    while ((amountMatch = amountPattern.exec(line)) !== null) {
      const val = parseFloat(amountMatch[1].replace(/,/g, ''));
      if (!isNaN(val)) {
        allAmounts.push(val);
      }
    }

    // Create transaction if we have date and amounts
    if (date && allAmounts.length > 0) {
      let amount = 0;
      let type: "income" | "expense" = "expense"; // Default

      // Logic for: Date | Description | Deposit | Withdrawal | Balance
      // If we see 3 numbers at the end, treat them as Deposit, Withdrawal, Balance
      if (allAmounts.length >= 3) {
        const [deposit, withdrawal, balance] = allAmounts.slice(-3);
        
        // Check if this looks like the specific format (one is 0, one is value)
        // We use a small threshold for 0 to account for potential OCR float issues, though usually it's 0
        if (deposit > 0 && withdrawal === 0) {
          amount = deposit;
          type = "income";
        } else if (withdrawal > 0 && deposit === 0) {
          amount = withdrawal;
          type = "expense";
        } else {
          // Fallback: If structure isn't clear, use the largest non-balance amount
          // Assuming Balance is the last one and usually the largest or cumulative
          const validAmounts = allAmounts.filter(a => a > 0);
          // If the last amount is the largest, it's likely the balance, so exclude it if we have others
          if (validAmounts.length > 1 && validAmounts[validAmounts.length - 1] === Math.max(...validAmounts)) {
             amount = Math.max(...validAmounts.slice(0, -1));
          } else {
             amount = Math.max(...validAmounts);
          }
          
          const isIncome = /credit|deposit|salary|income|received/i.test(line);
          type = isIncome ? "income" : "expense";
        }
      } else {
        // Standard logic for fewer columns (Date | Desc | Amount)
        const validAmounts = allAmounts.filter(a => a > 0);
        if (validAmounts.length > 0) {
          amount = Math.max(...validAmounts);
          const isIncome = /credit|deposit|salary|income|received/i.test(line);
          type = isIncome ? "income" : "expense";
        }
      }

      if (amount > 0) {
        transactions.push({
          date,
          description: cleanDescription(description),
          amount,
          type,
          category: categorizeTransaction(description),
        });
      }
    }
  }

  return transactions;
}

function parseDate(dateStr: string): Date | null {
  try {
    // Try different date formats
    const formats = [
      // DD/MM/YYYY or DD-MM-YYYY
      /^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/,
      // YYYY/MM/DD or YYYY-MM-DD
      /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/,
    ];

    for (const format of formats) {
      const match = dateStr.match(format);
      if (match) {
        if (match[1].length === 4) {
          // YYYY-MM-DD
          return new Date(`${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`);
        } else {
          // DD-MM-YYYY
          const year = match[3].length === 2 ? `20${match[3]}` : match[3];
          return new Date(`${year}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`);
        }
      }
    }

    // Try parsing with Date constructor
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      return parsed;
    }

    return null;
  } catch {
    return null;
  }
}

function cleanDescription(desc: string): string {
  // Remove common noise words and patterns
  return desc
    .replace(/Rs\.?|INR|₹|\d+(?:,\d+)*(?:\.\d{2})?/g, '')
    .replace(/debit|credit|withdraw|deposit/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100); // Limit length
}

function categorizeTransaction(description: string): string {
  const desc = description.toLowerCase();

  const categories: Record<string, string[]> = {
    "Food & Dining": ["restaurant", "food", "cafe", "coffee", "dining", "swiggy", "zomato", "burger", "pizza"],
    "Transportation": ["uber", "ola", "taxi", "petrol", "fuel", "metro", "bus", "train", "parking"],
    "Shopping": ["amazon", "flipkart", "mall", "shopping", "store", "market", "retail"],
    "Entertainment": ["movie", "cinema", "netflix", "spotify", "game", "entertainment", "theatre"],
    "Bills & Utilities": ["electricity", "water", "gas", "internet", "mobile", "bill", "recharge", "telecom"],
    "Healthcare": ["hospital", "doctor", "medical", "pharmacy", "medicine", "health", "clinic"],
    "Income": ["salary", "income", "credit", "received", "transfer in", "deposit"],
  };

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => desc.includes(keyword))) {
      return category;
    }
  }

  return "Shopping"; // Default category
}

export interface SpendingAnalysis {
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  categoryBreakdown: Record<string, number>;
  monthlyAverage: number;
  predictions: {
    nextMonth: number;
    nextThreeMonths: number[];
    confidence: string;
  };
  suggestions: string[];
}

export function analyzeSpending(
  transactions: Array<{ amount: string; type: string; category: string; date: Date }>
): SpendingAnalysis {
  let totalIncome = 0;
  let totalExpenses = 0;
  const categoryBreakdown: Record<string, number> = {};

  // Calculate totals
  for (const t of transactions) {
    const amount = parseFloat(t.amount);
    if (t.type === "income") {
      totalIncome += amount;
    } else {
      totalExpenses += amount;
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + amount;
    }
  }

  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

  // Calculate monthly average (assuming 3 months)
  const monthlyAverage = totalExpenses / 3;

  // Simple prediction: next month = average of past 3 months + 5% growth
  const nextMonth = monthlyAverage * 1.05;
  const nextThreeMonths = [
    nextMonth,
    nextMonth * 1.05,
    nextMonth * 1.1,
  ];

  // Generate suggestions
  const suggestions: string[] = [];
  
  if (savingsRate < 20) {
    suggestions.push("💡 Your savings rate is below 20%. Try to reduce expenses in your highest spending categories.");
  }
  
  const topCategory = Object.entries(categoryBreakdown)
    .sort(([, a], [, b]) => b - a)[0];
  
  if (topCategory) {
    suggestions.push(`💰 Your highest spending is in ${topCategory[0]} (₹${topCategory[1].toFixed(0)}). Consider setting a budget for this category.`);
  }
  
  if (totalExpenses > totalIncome) {
    suggestions.push("⚠️ Your expenses exceed your income! Prioritize essential spending and reduce non-essential purchases.");
  } else if (savingsRate > 30) {
    suggestions.push("✅ Great job! You're saving over 30% of your income. Consider investing your savings for long-term growth.");
  }
  
  suggestions.push(`📊 Based on your spending pattern, you'll likely spend ₹${nextMonth.toFixed(0)} next month. Plan accordingly!`);

  return {
    totalIncome,
    totalExpenses,
    netSavings,
    savingsRate: parseFloat(savingsRate.toFixed(2)),
    categoryBreakdown,
    monthlyAverage,
    predictions: {
      nextMonth,
      nextThreeMonths,
      confidence: transactions.length > 30 ? "High" : transactions.length > 15 ? "Medium" : "Low",
    },
    suggestions,
  };
}
