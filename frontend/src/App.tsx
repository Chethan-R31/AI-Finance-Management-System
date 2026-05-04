import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Transactions from "@/pages/Transactions";
import Goals from "@/pages/Goals";
import Alerts from "@/pages/Alerts";
import Integrations from "@/pages/Integrations";
import Profile from "@/pages/Profile";
import SpendingAnalysis from "@/pages/SpendingAnalysis";
import MutualFunds from "@/pages/MutualFunds";

function AppLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-2 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-auto bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/dashboard">
        {() => (
          <ProtectedLayout>
            <Dashboard />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/transactions">
        {() => (
          <ProtectedLayout>
            <Transactions />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/goals">
        {() => (
          <ProtectedLayout>
            <Goals />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/alerts">
        {() => (
          <ProtectedLayout>
            <Alerts />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/integrations">
        {() => (
          <ProtectedLayout>
            <Integrations />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/profile">
        {() => (
          <ProtectedLayout>
            <Profile />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/analysis">
        {() => (
          <ProtectedLayout>
            <SpendingAnalysis />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/mutual-funds">
        {() => (
          <ProtectedLayout>
            <MutualFunds />
          </ProtectedLayout>
        )}
      </Route>
      <Route path="/" component={Landing} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Router />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
