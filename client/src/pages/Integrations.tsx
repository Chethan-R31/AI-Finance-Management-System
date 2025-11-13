import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link2, ExternalLink, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Integrations() {
  const { toast } = useToast();

  const handlePlaidConnect = () => {
    toast({
      title: "Plaid Integration",
      description: "This is a stub. In production, this would open Plaid Link to connect your bank accounts.",
    });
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

      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-lg">Backend Integration Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            To wire the Plaid integration to your backend, follow these steps:
          </p>
          <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
            <li>Sign up for a Plaid account at <code className="bg-muted px-1 py-0.5 rounded">plaid.com/developers</code></li>
            <li>Obtain your Plaid API credentials (client_id, secret, public_key)</li>
            <li>Add credentials to your environment variables</li>
            <li>Install Plaid Node.js SDK: <code className="bg-muted px-1 py-0.5 rounded">npm install plaid</code></li>
            <li>Implement the following backend endpoints:
              <ul className="mt-2 ml-6 space-y-1 list-disc list-inside">
                <li><code className="bg-muted px-1 py-0.5 rounded">POST /api/integrations/plaid/create-link-token</code> - Generate Plaid Link token</li>
                <li><code className="bg-muted px-1 py-0.5 rounded">POST /api/integrations/plaid/exchange-token</code> - Exchange public token for access token</li>
                <li><code className="bg-muted px-1 py-0.5 rounded">GET /api/integrations/plaid/transactions</code> - Fetch transactions from Plaid</li>
              </ul>
            </li>
            <li>Update the frontend button handler to call your backend endpoints</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
