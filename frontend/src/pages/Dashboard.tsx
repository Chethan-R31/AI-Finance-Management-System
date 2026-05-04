import { useQuery } from "@tanstack/react-query";
import { Wallet, TrendingDown, TrendingUp, PiggyBank, AlertCircle, Target } from "lucide-react";
import { SummaryCard } from "@/components/SummaryCard";
import { SpendingChart } from "@/components/SpendingChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import type { UserSummary, Goal, Alert } from "@shared/schema";
import dayjs from "dayjs";

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useQuery<UserSummary>({
    queryKey: ["/api/user/summary"],
  });

  const { data: goalsData, isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: alertsData, isLoading: alertsLoading } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  const activeGoals = goalsData?.filter(g => g.status === "active").slice(0, 3) || [];
  const recentAlerts = alertsData?.filter(a => !a.isRead).slice(0, 3) || [];

  if (summaryLoading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Overview of your financial health
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <SummaryCard
          title="Total Balance"
          value={`₹${summary?.balance.toLocaleString() || "0"}`}
          icon={Wallet}
        />
        <SummaryCard
          title="This Month Spending"
          value={`₹${summary?.monthSpend.toLocaleString() || "0"}`}
          icon={TrendingDown}
          trend={{
            value: summary ? `${((summary.monthSpend / summary.balance) * 100).toFixed(1)}%` : "0%",
            isPositive: false,
          }}
        />
        <SummaryCard
          title="This Month Income"
          value={`₹${summary?.monthIncome.toLocaleString() || "0"}`}
          icon={TrendingUp}
          trend={{
            value: `${summary?.savingsRate.toFixed(1) || 0}%`,
            isPositive: true,
          }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {summary && (
          <SpendingChart
            labels={summary.trend.labels}
            data={summary.trend.values}
            incomeData={summary.trend.incomeValues}
            prediction={summary.nextMonthEstimate}
          />
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold">Active Goals</CardTitle>
            <Link href="/goals">
              <Badge variant="outline" className="hover-elevate cursor-pointer" data-testid="link-view-all-goals">
                View All
              </Badge>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {goalsLoading ? (
              <>
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </>
            ) : activeGoals.length === 0 ? (
              <div className="text-center py-8">
                <Target className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No active goals</p>
              </div>
            ) : (
              activeGoals.map((goal) => {
                const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
                return (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{goal.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {progress.toFixed(0)}%
                      </span>
                    </div>
                    <Progress value={progress} className="h-2" />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>₹{parseFloat(goal.currentAmount).toLocaleString()}</span>
                      <span>₹{parseFloat(goal.targetAmount).toLocaleString()}</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">Recent Alerts</CardTitle>
          <Link href="/alerts">
            <Badge variant="outline" className="hover-elevate cursor-pointer" data-testid="link-view-all-alerts">
              View All
            </Badge>
          </Link>
        </CardHeader>
        <CardContent>
          {alertsLoading ? (
            <Skeleton className="h-24" />
          ) : recentAlerts.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No new alerts</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start gap-4 p-4 rounded-md border hover-elevate transition-all duration-150"
                >
                  <div className="mt-1">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        alert.severity === "error"
                          ? "bg-destructive"
                          : alert.severity === "warning"
                          ? "bg-orange-500"
                          : alert.severity === "success"
                          ? "bg-green-500"
                          : "bg-blue-500"
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {alert.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {dayjs(alert.createdAt).fromNow()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {summary && summary.nextMonthEstimate > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <PiggyBank className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">AI Prediction for Next Month</p>
                <p className="text-2xl font-bold font-mono">
                  ₹{summary.nextMonthEstimate.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Based on your spending patterns
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
