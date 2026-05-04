import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryModal } from "@/components/CategoryModal";
import { PassbookUploadModal } from "@/components/PassbookUploadModal";
import { EmptyState } from "@/components/EmptyState";
import { Search, Filter, Edit, Receipt, ChevronLeft, ChevronRight, Upload, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Transaction, TransactionsResponse } from "@shared/schema";
import { TRANSACTION_CATEGORIES } from "@shared/schema";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export default function Transactions() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const limit = 10;

  const { data, isLoading } = useQuery<TransactionsResponse>({
    queryKey: ["/api/transactions", { page, limit, category: categoryFilter, search: searchTerm }],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, category, notes }: { id: string; category: string; notes?: string }) => {
      return apiRequest("PUT", `/api/transactions/${id}`, { category, notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/summary"] });
      toast({
        title: "Transaction updated",
        description: "Category has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update transaction. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleEditCategory = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setModalOpen(true);
  };

  const handleSaveCategory = (transactionId: string, category: string, notes?: string) => {
    updateMutation.mutate({ id: transactionId, category, notes });
  };

  const totalPages = data ? Math.ceil(data.total / limit) : 1;

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Transactions</h1>
          <p className="text-sm text-muted-foreground mt-1">
            View and manage all your transactions
          </p>
        </div>
        <Button onClick={() => setUploadModalOpen(true)} className="gap-2">
          <Upload className="w-4 h-4" />
          Upload Passbook
        </Button>
        <Button variant="outline" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/transactions"] })} title="Refresh Transactions">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-filter-category">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="UPI">UPI Transactions</SelectItem>
                {TRANSACTION_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : !data || data.transactions.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No transactions found"
              description="There are no transactions matching your filters. Try adjusting your search criteria."
            />
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.transactions.map((transaction) => (
                      <TableRow key={transaction.id} className="hover-elevate">
                        <TableCell className="text-sm text-muted-foreground">
                          {dayjs(transaction.date).format("MMM D, YYYY")}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{transaction.description}</p>
                            {transaction.notes && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {transaction.notes}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{transaction.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={`font-bold font-mono ${
                              transaction.type === "income"
                                ? "text-green-600"
                                : "text-foreground"
                            }`}
                          >
                            {transaction.type === "income" ? "+" : "-"}₹
                            {parseFloat(transaction.amount).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditCategory(transaction)}
                            data-testid={`button-edit-${transaction.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="md:hidden divide-y">
                {data.transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="p-4 space-y-3 hover-elevate transition-all duration-150"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium">{transaction.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {dayjs(transaction.date).format("MMM D, YYYY")}
                        </p>
                      </div>
                      <span
                        className={`font-bold font-mono text-lg ${
                          transaction.type === "income"
                            ? "text-green-600"
                            : "text-foreground"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}₹
                        {parseFloat(transaction.amount).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{transaction.category}</Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditCategory(transaction)}
                        data-testid={`button-edit-${transaction.id}`}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between p-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Showing {(page - 1) * limit + 1} to{" "}
                  {Math.min(page * limit, data.total)} of {data.total} transactions
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    data-testid="button-prev-page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    data-testid="button-next-page"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <CategoryModal
        transaction={selectedTransaction}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSave={handleSaveCategory}
      />
      
      <PassbookUploadModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
      />
    </div>
  );
}
