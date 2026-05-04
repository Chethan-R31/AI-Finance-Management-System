import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link2, ExternalLink, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { usePlaidLink, PlaidLinkOnSuccess } from "react-plaid-link";

export default function Integrations() {
  const { toast } = useToast();
  const [linkToken, setLinkToken] = useState<string | null>(null);

  const generateToken = async () => {
    try {
      const response = await fetch('/api/plaid/create_link_token', {
        method: 'POST',
      });
      const data = await response.json();
      if (data.link_token) {
        setLinkToken(data.link_token);
      } else {
        // If Plaid is not configured on backend, we might get an error
        console.warn("Plaid link token not received:", data);
      }
    } catch (error) {
      console.error("Error fetching link token", error);
    }
  };

  useEffect(() => {
    generateToken();
  }, []);

  const onSuccess = useCallback<PlaidLinkOnSuccess>(async (public_token, metadata) => {
    try {
      const response = await fetch('/api/plaid/exchange_public_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ public_token }),
      });
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Bank account connected successfully!",
        });
      } else {
        throw new Error("Failed to exchange token");
      }
    } catch (error) {
      console.error("Error exchanging token", error);
      toast({
        title: "Error",
        description: "Failed to connect bank account.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess,
  });

  const handlePlaidConnect = () => {
    if (ready) {
      open();
    } else {
      if (!linkToken) {
        toast({
          title: "Configuration Missing",
          description: "Plaid credentials are not configured on the server.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Loading",
          description: "Plaid is initializing...",
        });
      }
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Integrations</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Connect external services to enhance your financial management
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="hover-elevate transition-all duration-150">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Link2 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle>Plaid</CardTitle>
                  <CardDescription>Bank Account Connection</CardDescription>
                </div>
              </div>
              <Badge variant="outline">Available</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Securely connect your bank accounts to automatically import transactions and monitor your balances in real-time.
            </p>
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Features:</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  Automatic transaction sync
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  Real-time balance updates
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  Bank-level security
                </li>
              </ul>
            </div>
            <Button
              onClick={handlePlaidConnect}
              className="w-full"
              data-testid="button-connect-plaid"
            >
              <Link2 className="w-4 h-4 mr-2" />
              Connect with Plaid
            </Button>
          </CardContent>
        </Card>

        <Card className="opacity-60">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                  <ExternalLink className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <CardTitle>More Integrations</CardTitle>
                  <CardDescription>Coming Soon</CardDescription>
                </div>
              </div>
              <Badge variant="secondary">Coming Soon</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We're working on adding more integrations to help you manage your finances better.
            </p>
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Planned Integrations:</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">• Investment accounts (Robinhood, E*TRADE)</li>
                <li className="flex items-center gap-2">• Credit score monitoring</li>
                <li className="flex items-center gap-2">• Bill payment reminders</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
