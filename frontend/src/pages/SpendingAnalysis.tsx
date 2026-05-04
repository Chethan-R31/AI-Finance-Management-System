import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, DollarSign, PiggyBank, AlertCircle, Lightbulb } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface SpendingAnalysisData {
  period: string;
  transactionCount: number;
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

export default function SpendingAnalysis() {
  const { data, isLoading } = useQuery<SpendingAnalysisData>({
    queryKey: ["/api/analytics/spending-analysis"],
    queryFn: async () => {
      const response = await fetch("/api/analytics/spending-analysis?months=3", {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch analysis");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data || data.transactionCount === 0) {
    return (
      <div className="p-4 md:p-8">
        <Card>
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">No Data Available</h2>
            <p className="text-muted-foreground">
              Upload your passbook or add transactions to see spending analysis and predictions.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const categoryEntries = Object.entries(data.categoryBreakdown).sort(([, a], [, b]) => b - a);
  const topCategory = categoryEntries[0];

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Spending Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Based on {data.transactionCount} transactions over the past 3 months
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Total Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₹{data.totalIncome.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ₹{data.totalExpenses.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <PiggyBank className="w-4 h-4" />
              Net Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${data.netSavings >= 0 ? "text-green-600" : "text-red-600"}`}>
              ₹{data.netSavings.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Savings Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.savingsRate.toFixed(1)}%</div>
            <Progress value={Math.min(data.savingsRate, 100)} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Predictions */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Expense Predictions</CardTitle>
          <p className="text-sm text-muted-foreground">
            Based on linear regression analysis • Confidence: {data.predictions.confidence}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Next Month</p>
              <p className="text-2xl font-bold">₹{data.predictions.nextMonth.toFixed(0)}</p>
              <Badge variant={data.predictions.nextMonth > data.monthlyAverage ? "destructive" : "default"} className="mt-2">
                {data.predictions.nextMonth > data.monthlyAverage ? "↑" : "↓"} 
                {" "}
                {Math.abs(((data.predictions.nextMonth - data.monthlyAverage) / data.monthlyAverage) * 100).toFixed(1)}%
              </Badge>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">2 Months Ahead</p>
              <p className="text-2xl font-bold">₹{data.predictions.nextThreeMonths[1].toFixed(0)}</p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">3 Months Ahead</p>
              <p className="text-2xl font-bold">₹{data.predictions.nextThreeMonths[2].toFixed(0)}</p>
            </div>
          </div>
          
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              <strong>Monthly Average:</strong> ₹{data.monthlyAverage.toFixed(0)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {categoryEntries.map(([category, amount]) => {
            const percentage = (amount / data.totalExpenses) * 100;
            return (
              <div key={category} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{category}</span>
                  <span className="text-muted-foreground">
                    ₹{amount.toFixed(0)} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <Progress value={percentage} />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Smart Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-600" />
            Smart Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.suggestions.map((suggestion, index) => (
              <div
                key={index}
                className="p-4 border rounded-lg bg-gradient-to-r from-blue-50 to-purple-50"
              >
                <p className="text-sm">{suggestion}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
