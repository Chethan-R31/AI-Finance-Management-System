import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { Bell, AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Alert } from "@shared/schema";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

const severityConfig = {
  info: { icon: Info, color: "bg-blue-500", label: "Info" },
  warning: { icon: AlertTriangle, color: "bg-orange-500", label: "Warning" },
  error: { icon: AlertCircle, color: "bg-destructive", label: "Error" },
  success: { icon: CheckCircle2, color: "bg-green-500", label: "Success" },
};

export default function Alerts() {
  const { toast } = useToast();

  const { data: alerts, isLoading } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => apiRequest("PUT", `/api/alerts/${id}`, { isRead: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      toast({ title: "Alert marked as read" });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unreadAlerts = alerts?.filter(a => !a.isRead) || [];
      await Promise.all(
        unreadAlerts.map(alert => apiRequest("PUT", `/api/alerts/${alert.id}`, { isRead: true }))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      toast({ title: "All alerts marked as read" });
    },
  });

  const unreadCount = alerts?.filter(a => !a.isRead).length || 0;

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Alerts & Notifications</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Stay updated on your financial activity
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            data-testid="button-mark-all-read"
          >
            Mark All Read
          </Button>
        )}
      </div>

      {unreadCount > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">
                  You have {unreadCount} unread {unreadCount === 1 ? "alert" : "alerts"}
                </p>
                <p className="text-sm text-muted-foreground">
                  Review your notifications to stay on top of your finances
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : !alerts || alerts.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No alerts"
              description="You're all caught up! You'll be notified here when there's important activity."
            />
          ) : (
            <div className="divide-y">
              {alerts.map((alert) => {
                const config = severityConfig[alert.severity as keyof typeof severityConfig];
                const Icon = config.icon;

                return (
                  <div
                    key={alert.id}
                    className={`p-6 hover-elevate transition-all duration-150 ${
                      !alert.isRead ? "bg-muted/30" : ""
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-1">
                        <div className={`w-2 h-2 rounded-full ${config.color}`} />
                      </div>
                      <div className={`w-10 h-10 rounded-full ${config.color}/10 flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-5 h-5 text-${config.color.replace('bg-', '')}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-1">
                          <h3 className={`font-semibold ${!alert.isRead ? "text-foreground" : "text-muted-foreground"}`}>
                            {alert.title}
                          </h3>
                          <Badge variant="outline" className="flex-shrink-0">
                            {config.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {alert.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-muted-foreground">
                            {dayjs(alert.createdAt).fromNow()}
                          </p>
                          {!alert.isRead && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markReadMutation.mutate(alert.id)}
                              data-testid={`button-mark-read-${alert.id}`}
                            >
                              Mark as read
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
