import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Loader2, TrendingUp, Target, AlertCircle, CheckCircle2 } from "lucide-react";
import type { MutualFundRecommendation } from "@shared/schema";

interface RecommendationsResponse {
  recommendations: MutualFundRecommendation[];
  analysis: {
    monthlyIncome: number;
    monthlyExpense: number;
    monthlySavings: number;
    savingsRate: string;
  };
  reason: string;
}

export default function MutualFunds() {
  const [selectedFund, setSelectedFund] = useState<MutualFundRecommendation | null>(null);
  const [riskTolerance, setRiskTolerance] = useState<"low" | "medium" | "high">("medium");

  const { data, isLoading, refetch } = useQuery<RecommendationsResponse>({
    queryKey: ["/api/mutual-funds/recommendations", riskTolerance],
    queryFn: async () => {
      const res = await fetch(`/api/mutual-funds/recommendations?riskTolerance=${riskTolerance}`);
      if (!res.ok) throw new Error("Failed to fetch recommendations");
      return res.json();
    },
  });

  useEffect(() => {
    refetch();
  }, [riskTolerance, refetch]);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "low":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "high":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getFundTypeIcon = (type: string) => {
    switch (type) {
      case "equity":
        return <TrendingUp className="w-5 h-5 text-blue-600" />;
      case "debt":
        return <AlertCircle className="w-5 h-5 text-green-600" />;
      case "hybrid":
        return <Target className="w-5 h-5 text-purple-600" />;
      case "liquid":
        return <CheckCircle2 className="w-5 h-5 text-orange-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mutual Fund Recommendations</h1>
        <p className="text-muted-foreground mt-2">
          Personalized mutual fund recommendations based on your financial profile
        </p>
      </div>

      {/* Risk Tolerance Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Your Risk Preference</CardTitle>
          <CardDescription>
            Select your investment risk tolerance to get tailored recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            {["low", "medium", "high"].map((risk) => (
              <Button
                key={risk}
                onClick={() => setRiskTolerance(risk as "low" | "medium" | "high")}
                variant={riskTolerance === risk ? "default" : "outline"}
                className="capitalize"
              >
                {risk} Risk
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Financial Analysis */}
          {data && (
            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
              <CardHeader>
                <CardTitle>Your Financial Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Income</p>
                    <p className="text-2xl font-bold">
                      ₹{(data.analysis.monthlyIncome / 1000).toFixed(1)}K
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Expense</p>
                    <p className="text-2xl font-bold">
                      ₹{(data.analysis.monthlyExpense / 1000).toFixed(1)}K
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Savings</p>
                    <p className="text-2xl font-bold text-green-600">
                      ₹{(data.analysis.monthlySavings / 1000).toFixed(1)}K
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Savings Rate</p>
                    <p className="text-2xl font-bold text-blue-600">{data.analysis.savingsRate}</p>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border border-blue-200">
                  <p className="text-sm font-semibold text-blue-900">💡 {data.reason}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommended Funds */}
          {data && (
            <div>
              <h2 className="text-2xl font-bold mb-4">
                Recommended Funds for You ({data.recommendations.length})
              </h2>

              <div className="grid gap-4">
                {data.recommendations.map((fund) => (
                  <Card
                    key={fund.id}
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => setSelectedFund(fund)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            {getFundTypeIcon(fund.fundType)}
                            <div>
                              <h3 className="font-bold text-lg">{fund.name}</h3>
                              <p className="text-sm text-muted-foreground">{fund.category}</p>
                            </div>
                          </div>
                          <p className="text-sm mb-3">{fund.description}</p>

                          <div className="grid grid-cols-2 gap-4 md:grid-cols-5 mb-3">
                            <div>
                              <p className="text-xs text-muted-foreground">Expected Return</p>
                              <p className="font-semibold text-green-600">
                                {fund.expectedReturn}% p.a.
                              </p>
                            </div>
                            {fund.nav && (
                              <div>
                                <p className="text-xs text-muted-foreground">Current NAV</p>
                                <p className="font-semibold">₹{fund.nav.toFixed(2)}</p>
                                <p className="text-[10px] text-muted-foreground">{fund.navDate}</p>
                              </div>
                            )}
                            <div>
                              <p className="text-xs text-muted-foreground">Expense Ratio</p>
                              <p className="font-semibold">{fund.expenseRatio}%</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Min Investment</p>
                              <p className="font-semibold">₹{fund.minimumInvestment}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Risk Level</p>
                              <Badge className={getRiskColor(fund.riskLevel)}>
                                {fund.riskLevel}
                              </Badge>
                            </div>
                          </div>

                          <p className="text-xs text-muted-foreground italic">
                            Suitable for: {fund.suitableFor}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Fund Details Modal */}
          {selectedFund && (
            <Card className="border-2 border-primary">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{selectedFund.name}</CardTitle>
                    <CardDescription>{selectedFund.category}</CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedFund(null)}
                  >
                    ✕
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="bg-muted p-3 rounded">
                    <p className="text-xs text-muted-foreground">Expected Return</p>
                    <p className="text-lg font-bold text-green-600">
                      {selectedFund.expectedReturn}%
                    </p>
                  </div>
                  <div className="bg-muted p-3 rounded">
                    <p className="text-xs text-muted-foreground">Expense Ratio</p>
                    <p className="text-lg font-bold">{selectedFund.expenseRatio}%</p>
                  </div>
                  <div className="bg-muted p-3 rounded">
                    <p className="text-xs text-muted-foreground">Min Investment</p>
                    <p className="text-lg font-bold">₹{selectedFund.minimumInvestment}</p>
                  </div>
                  <div className="bg-muted p-3 rounded">
                    <p className="text-xs text-muted-foreground">Risk Level</p>
                    <Badge className={`${getRiskColor(selectedFund.riskLevel)} capitalize`}>
                      {selectedFund.riskLevel}
                    </Badge>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" /> Pros
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {selectedFund.pros.map((pro, i) => (
                      <li key={i} className="text-muted-foreground">
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" /> Cons
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {selectedFund.cons.map((con, i) => (
                      <li key={i} className="text-muted-foreground">
                        {con}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-blue-900 mb-1">Suitable for:</p>
                  <p className="text-sm text-blue-800">{selectedFund.suitableFor}</p>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => {
                    window.open(`https://www.amfiindia.com`, "_blank");
                  }}>
                    Invest Now
                  </Button>
                  <Button variant="outline" onClick={() => setSelectedFund(null)}>
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
