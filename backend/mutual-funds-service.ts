// Mutual Fund Recommendations Service
import type { MutualFundRecommendation } from "@shared/schema";

export const mutualFundDatabase: MutualFundRecommendation[] = [
  // Equity Funds
  {
    id: "mf-001",
    name: "Axis Long Term Equity Fund",
    schemeCode: "120503",
    fundType: "equity",
    category: "Large Cap",
    riskLevel: "medium",
    expectedReturn: 12.5,
    minimumInvestment: 500,
    expenseRatio: 0.65,
    description: "Focus on blue-chip companies with long-term growth potential",
    pros: [
      "Diversified portfolio",
      "Strong fund manager track record",
      "Lower expense ratio",
      "Tax-efficient for long-term investors"
    ],
    cons: [
      "Market volatility exposure",
      "Requires 3+ year investment horizon",
      "May underperform in bull markets"
    ],
    suitableFor: "Long-term investors with moderate risk tolerance"
  },
  {
    id: "mf-002",
    name: "ICICI Prudential Bluechip Fund",
    schemeCode: "120586",
    fundType: "equity",
    category: "Large Cap",
    riskLevel: "high",
    expectedReturn: 14.2,
    minimumInvestment: 500,
    expenseRatio: 0.72,
    description: "Invests across large-cap stocks for stable growth",
    pros: [
      "Higher growth potential",
      "Diversified across market caps",
      "Flexible allocation strategy",
      "Good for wealth creation"
    ],
    cons: [
      "Higher volatility",
      "Higher risk during downturns",
      "Requires strong risk tolerance"
    ],
    suitableFor: "Aggressive investors with 5+ year horizon"
  },
  {
    id: "mf-003",
    name: "SBI Focused Equity Fund",
    schemeCode: "119725",
    fundType: "equity",
    category: "Focused",
    riskLevel: "high",
    expectedReturn: 15.8,
    minimumInvestment: 500,
    expenseRatio: 0.88,
    description: "Concentrated portfolio of high-conviction stocks",
    pros: [
      "High growth potential",
      "Active stock selection",
      "Lower number of holdings",
      "Potential for alpha generation"
    ],
    cons: [
      "Concentration risk",
      "Higher volatility",
      "Requires active management"
    ],
    suitableFor: "Experienced investors seeking aggressive growth"
  },

  // Mid Cap Funds
  {
    id: "mf-010",
    name: "Kotak Emerging Equity Fund",
    schemeCode: "120793",
    fundType: "equity",
    category: "Mid Cap",
    riskLevel: "high",
    expectedReturn: 16.0,
    minimumInvestment: 1000,
    expenseRatio: 0.74,
    description: "Focuses on high-growth mid-sized companies",
    pros: [
      "High growth potential",
      "Diversified mid-cap exposure",
      "Strong long-term track record",
      "Suitable for wealth creation"
    ],
    cons: [
      "Higher volatility than large caps",
      "Longer time horizon needed",
      "May underperform in downturns"
    ],
    suitableFor: "Investors with 5+ year horizon seeking higher growth"
  },
  {
    id: "mf-011",
    name: "Nippon India Growth Fund",
    schemeCode: "118834",
    fundType: "equity",
    category: "Mid Cap",
    riskLevel: "medium",
    expectedReturn: 14.5,
    minimumInvestment: 500,
    expenseRatio: 0.78,
    description: "Blend of mid and select small-cap stocks",
    pros: [
      "Diversified across growth sectors",
      "Managed volatility for mid caps",
      "Consistent performance",
      "Good SIP candidate"
    ],
    cons: [
      "Still higher risk than large caps",
      "Returns can be cyclical",
      "Liquidity risk in small-cap sleeve"
    ],
    suitableFor: "Investors comfortable with mid-cap risk profile"
  },

  // Debt Funds
  {
    id: "mf-004",
    name: "HDFC Short Term Debt Fund",
    schemeCode: "119062",
    fundType: "debt",
    category: "Short Duration",
    riskLevel: "low",
    expectedReturn: 5.5,
    minimumInvestment: 1000,
    expenseRatio: 0.45,
    description: "Invests in bonds with 1-3 year maturity",
    pros: [
      "Low volatility",
      "Regular income",
      "Low expense ratio",
      "Better returns than savings account"
    ],
    cons: [
      "Interest rate risk",
      "Lower returns than equity",
      "Credit risk exposure"
    ],
    suitableFor: "Conservative investors with 1-3 year horizon"
  },
  {
    id: "mf-005",
    name: "Aditya Birla Sun Life Liquid Fund",
    schemeCode: "119533",
    fundType: "liquid",
    category: "Liquid",
    riskLevel: "low",
    expectedReturn: 4.2,
    minimumInvestment: 100,
    expenseRatio: 0.30,
    description: "Daily redemption with money market instruments",
    pros: [
      "Instant liquidity",
      "Very low risk",
      "Better than bank deposits",
      "No lock-in period"
    ],
    cons: [
      "Lower returns",
      "Not suitable for long-term",
      "Inflation risk"
    ],
    suitableFor: "Emergency funds and short-term parking"
  },

  // Hybrid Funds
  {
    id: "mf-006",
    name: "ICICI Prudential Balanced Advantage Fund",
    schemeCode: "120594",
    fundType: "hybrid",
    category: "Dynamic Allocation",
    riskLevel: "medium",
    expectedReturn: 9.5,
    minimumInvestment: 500,
    expenseRatio: 0.65,
    description: "Dynamic allocation between equity and debt based on valuation",
    pros: [
      "Lower volatility than pure equity",
      "Automatic rebalancing",
      "Suitable for most investors",
      "Tax-efficient"
    ],
    cons: [
      "Complexity in understanding",
      "Underperformance in strong bull markets",
      "May miss timing opportunities"
    ],
    suitableFor: "Moderate investors seeking balanced growth and stability"
  },
  {
    id: "mf-007",
    name: "HDFC Dividend Yield Fund",
    schemeCode: "119060",
    fundType: "hybrid",
    category: "Dividend",
    riskLevel: "medium",
    expectedReturn: 8.3,
    minimumInvestment: 500,
    expenseRatio: 0.70,
    description: "Focuses on dividend-paying stocks with moderate bonds",
    pros: [
      "Regular income through dividends",
      "Lower volatility",
      "Proven companies",
      "Good for retirees"
    ],
    cons: [
      "Lower capital appreciation",
      "Dividend cuts possible",
      "Limited growth potential"
    ],
    suitableFor: "Income-seeking investors and retirees"
  },

  // Specialty Funds
  {
    id: "mf-008",
    name: "SBI Banking & Financial Services Fund",
    schemeCode: "119740",
    fundType: "equity",
    category: "Sector",
    riskLevel: "high",
    expectedReturn: 16.5,
    minimumInvestment: 500,
    expenseRatio: 0.80,
    description: "Focused on banking and financial sector stocks",
    pros: [
      "High growth in bull markets",
      "Sector-specific concentration",
      "Benefit from economic growth",
      "Strong dividend history"
    ],
    cons: [
      "Sector concentration risk",
      "Interest rate sensitivity",
      "Economic cycle dependent"
    ],
    suitableFor: "Investors bullish on financial sector"
  },
  {
    id: "mf-009",
    name: "Tata Digital India Fund",
    schemeCode: "135800",
    fundType: "equity",
    category: "Sector",
    riskLevel: "high",
    expectedReturn: 18.2,
    minimumInvestment: 500,
    expenseRatio: 0.85,
    description: "Invests in IT and technology companies",
    pros: [
      "High growth potential",
      "Exposure to digital economy",
      "Strong earnings growth",
      "Future-oriented"
    ],
    cons: [
      "High valuation risk",
      "Sector volatility",
      "Concentration risk",
      "May be overpriced"
    ],
    suitableFor: "Aggressive investors in tech-focused India growth"
  }
];

// Cache for NAV data to avoid hitting API too frequently
const navCache = new Map<string, { nav: number; date: string; timestamp: number }>();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

async function fetchLiveNav(schemeCode: string): Promise<{ nav: number; date: string } | null> {
  try {
    // Check cache first
    const cached = navCache.get(schemeCode);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return { nav: cached.nav, date: cached.date };
    }

    const response = await fetch(`https://api.mfapi.in/mf/${schemeCode}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch NAV for ${schemeCode}`);
    }

    const data = await response.json();
    if (data.data && data.data.length > 0) {
      const latest = data.data[0];
      const nav = parseFloat(latest.nav);
      const date = latest.date;

      // Update cache
      navCache.set(schemeCode, { nav, date, timestamp: Date.now() });
      return { nav, date };
    }
    return null;
  } catch (error) {
    console.error(`Error fetching NAV for ${schemeCode}:`, error);
    return null;
  }
}

export async function getMutualFundRecommendations(
  monthlyIncome: number,
  monthlyExpense: number,
  riskTolerance: "low" | "medium" | "high" = "medium"
): Promise<MutualFundRecommendation[]> {
  const income = monthlyIncome;

  // Tiered recommendations based on income
  let recommendations: MutualFundRecommendation[];
  if (income < 25000) {
    // Lower income: focus on stability with large caps
    recommendations = mutualFundDatabase.filter(
      mf => mf.category.toLowerCase().includes("large cap")
    );
  } else if (income <= 50000) {
    // Mid income: allow large + mid caps for balanced growth
    recommendations = mutualFundDatabase.filter((mf) => {
      const category = mf.category.toLowerCase();
      return category.includes("large cap") || category.includes("mid cap");
    });
  } else {
    // Higher income: open up full universe
    recommendations = [...mutualFundDatabase];
  }

  // Respect risk tolerance within the chosen bucket
  if (riskTolerance === "low") {
    recommendations = recommendations.filter((mf) => mf.riskLevel === "low");
  } else if (riskTolerance === "medium") {
    recommendations = recommendations.filter((mf) => mf.riskLevel !== "high");
  }

  // Fetch live NAVs for recommendations
  const recommendationsWithNav = await Promise.all(
    recommendations.slice(0, 5).map(async (mf) => {
      if (mf.schemeCode) {
        const navData = await fetchLiveNav(mf.schemeCode);
        if (navData) {
          return { ...mf, nav: navData.nav, navDate: navData.date };
        }
      }
      return mf;
    })
  );

  return recommendationsWithNav;
}

export function getRecommendationReason(
  monthlyIncome: number,
  monthlyExpense: number,
  savingsAmount: number
): string {
  const savingsRate = (savingsAmount / monthlyIncome) * 100;

  if (savingsRate < 10) {
    return "You're saving less than 10%. Build an emergency fund first with liquid funds.";
  } else if (savingsRate < 20) {
    return "You're saving 10-20%. Start with a mix of liquid and short-term debt funds.";
  } else if (savingsRate < 30) {
    return "You're saving 20-30%. Consider a balanced approach with hybrid and equity funds.";
  } else {
    return "You're saving 30%+. You can consider aggressive equity investments for wealth creation.";
  }
}
