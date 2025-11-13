import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Shield, Database, RefreshCw, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { Transaction, Goal, Alert } from "@shared/schema";

export default function Admin() {
  const { toast } = useToast();
  const [isResetting, setIsResetting] = useState(false);

  const { data: transactions } = useQuery<{ transactions: Transaction[] }>({
    queryKey: ["/api/transactions", { page: 1, limit: 100 }],
  });

  const { data: goals } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: alerts } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  const handleResetData = async () => {
    setIsResetting(true);
    try {
      const response = await fetch("/api/admin/reset", {
        method: "POST",
      });

      if (response.ok) {
        await queryClient.invalidateQueries();
        toast({
          title: "Data Reset",
          description: "Mock data has been reinitialized successfully.",
        });
      } else {
        throw new Error("Reset failed");
      }
    } catch (error) {
      toast({
        title: "Reset Failed",
        description: "Failed to reset mock data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsResetting(false);
    }
  };

  const stats = [
    { label: "Total Transactions", value: transactions?.transactions?.length || 0, color: "bg-blue-500" },
    { label: "Active Goals", value: goals?.filter(g => g.status === "active").length || 0, color: "bg-green-500" },
    { label: "Unread Alerts", value: alerts?.filter(a => !a.isRead).length || 0, color: "bg-orange-500" },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
          <Shield className="w-6 h-6" />
          Admin Panel
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Debug and manage mock data
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full ${stat.color}/10 flex items-center justify-center`}>
                  <Database className={`w-6 h-6 text-${stat.color.replace('bg-', '')}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold font-mono">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>
            Reset or reinitialize the mock database
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted/50 rounded-md">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                <RefreshCw className="w-5 h-5 text-orange-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Reset Mock Data</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  This will reinitialize all mock data including transactions, goals, and alerts. 
                  All changes will be lost.
                </p>
                <Button
                  variant="outline"
                  onClick={handleResetData}
                  disabled={isResetting}
                  data-testid="button-reset-data"
                >
                  {isResetting ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reset Data
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
            Preview of mock transaction data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions?.transactions?.slice(0, 5).map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="text-sm">
                      {new Date(transaction.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-medium">{transaction.description}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{transaction.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={transaction.type === "income" ? "default" : "secondary"}>
                        {transaction.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      ${parseFloat(transaction.amount).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-green-500/5 border-green-500/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold">System Status</h3>
              <p className="text-sm text-muted-foreground">
                All systems operational. Mock API is running.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
