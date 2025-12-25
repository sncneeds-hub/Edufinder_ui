import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Crown, TrendingUp, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { getInstitutionSubscription, getLeadStats, getMySubscriptionRequests, SubscriptionRequest } from "@/lib/subscription-service";
import { SubscriptionManager } from "@/components/monetization/SubscriptionManager";
import { UpgradePrompt } from "@/components/monetization/UpgradePrompt";
import { SubscriptionTier } from "@/types/monetization";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function InstitutionSubscriptionPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [leadStats, setLeadStats] = useState<any>(null);
  const [requests, setRequests] = useState<SubscriptionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth/login");
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (user?.id) {
      loadSubscriptionData();
    }
  }, [user]);

  const loadSubscriptionData = async () => {
    try {
      // For demo, using user ID as institution ID
      // In production, link user to institution via institution_users table
      const institutionId = user.id;
      
      const [subData, statsData, requestsData] = await Promise.all([
        getInstitutionSubscription(institutionId),
        getLeadStats(institutionId),
        getMySubscriptionRequests()
      ]);

      setSubscription(subData);
      setLeadStats(statsData);
      setRequests(requestsData);
    } catch (error) {
      console.error("Error loading subscription:", error);
      toast.error("Failed to load subscription data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = async (tier: SubscriptionTier) => {
    // Navigate to pricing page with selected tier
    navigate(`/pricing?tier=${tier}`);
  };

  if (isLoading) {
    return (
      <div className="container py-20 flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading subscription details...</p>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="container py-20">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>No Active Subscription</CardTitle>
            <CardDescription>
              Get started with a free plan or upgrade to access premium features.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/pricing")} size="lg" className="w-full">
              View Pricing Plans
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const leadLimit = subscription.features.inquiriesLimit;
  const currentLeads = leadStats?.totalLeads || 0;

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Subscription Management</h1>
        <p className="text-muted-foreground">Manage your plan and track your usage</p>
      </div>

      {/* Pending Requests */}
      {requests.filter(r => r.status === 'pending').length > 0 && (
        <Alert className="bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-900/20">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-800 dark:text-amber-400">Pending Upgrade Request</AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300">
            {requests.find(r => r.status === 'pending')?.plan.toUpperCase()} plan upgrade request is being processed. 
            Submitted on {new Date(requests.find(r => r.status === 'pending')?.createdAt!).toLocaleDateString()}.
          </AlertDescription>
        </Alert>
      )}

      {/* Upgrade Prompt */}
      <UpgradePrompt
        currentTier={subscription.tier}
        leadsThisMonth={currentLeads}
        leadsLimit={leadLimit}
        missedLeads={0} // Calculate from analytics
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Current Plan Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl flex items-center gap-2">
                  Current Plan
                  {subscription.tier === "featured" && (
                    <Crown className="h-6 w-6 text-amber-500" />
                  )}
                </CardTitle>
                <CardDescription>
                  Active since {new Date(subscription.startDate).toLocaleDateString()}
                </CardDescription>
              </div>
              <Badge 
                variant={subscription.status === "active" ? "default" : "secondary"}
                className="text-sm px-3 py-1"
              >
                {subscription.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <h3 className="text-xl font-bold capitalize">{subscription.tier} Plan</h3>
                <p className="text-sm text-muted-foreground">
                  {subscription.billingPeriod === "annual" ? "Billed Annually" : "Billed Monthly"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">
                  ₹{subscription.billingPeriod === "annual" 
                    ? (subscription.features.inquiriesLimit === null ? "99,999" : subscription.tier === "basic" ? "29,999" : "0")
                    : (subscription.features.inquiriesLimit === null ? "9,999" : subscription.tier === "basic" ? "2,999" : "0")}
                </p>
                <p className="text-xs text-muted-foreground">
                  per {subscription.billingPeriod === "annual" ? "year" : "month"}
                </p>
              </div>
            </div>

            {/* Usage Stats */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Monthly Inquiry Usage</h4>
                <span className="text-sm text-muted-foreground">
                  {currentLeads} / {leadLimit === null ? "Unlimited" : leadLimit}
                </span>
              </div>
              {leadLimit !== null && (
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all ${
                        currentLeads >= leadLimit ? "bg-red-500" :
                        currentLeads >= leadLimit * 0.8 ? "bg-amber-500" :
                        "bg-primary"
                      }`}
                      style={{ width: `${Math.min((currentLeads / leadLimit) * 100, 100)}%` }}
                    />
                  </div>
                  {currentLeads >= leadLimit * 0.8 && (
                    <p className="text-xs text-amber-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {currentLeads >= leadLimit 
                        ? "You've reached your monthly limit" 
                        : "Approaching monthly limit"}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Features */}
            <div>
              <h4 className="font-semibold mb-3">Your Features</h4>
              <div className="grid gap-2 text-sm">
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Monthly Inquiries</span>
                  <Badge variant="outline">
                    {leadLimit === null ? "Unlimited" : leadLimit}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Analytics</span>
                  <Badge variant="outline" className="capitalize">
                    {subscription.features.analytics}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Support Level</span>
                  <Badge variant="outline" className="capitalize">
                    {subscription.features.support}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span>Featured Placement</span>
                  <Badge variant={subscription.features.featured ? "default" : "outline"}>
                    {subscription.features.featured ? "Yes" : "No"}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              {subscription.tier !== "featured" && (
                <Button 
                  onClick={() => navigate("/pricing")} 
                  className="flex-1"
                  size="lg"
                >
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Upgrade Plan
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={() => navigate("/pricing")}
                className="flex-1"
                size="lg"
              >
                View All Plans
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Leads This Month
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{leadStats?.totalLeads || 0}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {leadStats?.newLeads || 0} new inquiries
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Conversion Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {leadStats?.conversionRate?.toFixed(1) || 0}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {leadStats?.convertedLeads || 0} converted
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Renewal Date
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">
                {new Date(subscription.endDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {subscription.autoRenew ? "Auto-renew enabled" : "Manual renewal required"}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            View your subscription and billing history
          </CardDescription>
        </CardHeader>
        <CardContent>
          {requests.length > 0 ? (
            <div className="space-y-4">
              {requests.map((req) => (
                <div key={req.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <div className="font-medium flex items-center gap-2">
                      Upgrade to {req.plan.toUpperCase()}
                      <Badge variant={
                        req.status === 'approved' ? 'default' :
                        req.status === 'rejected' ? 'destructive' :
                        'secondary'
                      } className="text-[10px] h-4">
                        {req.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {req.billingPeriod === 'annual' ? 'Annual' : 'Monthly'} • ₹{req.amount.toLocaleString('en-IN')}
                    </div>
                    {req.adminNotes && (
                      <div className="text-xs text-red-500 bg-red-50 dark:bg-red-900/10 p-1 rounded">
                        Note: {req.adminNotes}
                      </div>
                    )}
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    {new Date(req.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No recent activity</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
