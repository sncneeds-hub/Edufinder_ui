import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, TrendingUp, Zap, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { SubscriptionTier } from "@/types/monetization";

interface UpgradePromptProps {
  currentTier: SubscriptionTier;
  leadsThisMonth: number;
  leadsLimit: number | null;
  missedLeads?: number;
}

export function UpgradePrompt({ currentTier, leadsThisMonth, leadsLimit, missedLeads = 0 }: UpgradePromptProps) {
  const navigate = useNavigate();

  // Show upgrade prompt based on different scenarios
  if (currentTier === "free" && leadsLimit && leadsThisMonth >= leadsLimit * 0.8) {
    return (
      <Alert className="border-amber-200 bg-amber-50">
        <AlertCircle className="h-5 w-5 text-amber-600" />
        <AlertTitle className="text-amber-900 font-bold">
          {leadsThisMonth >= leadsLimit 
            ? "Monthly Inquiry Limit Reached" 
            : "Almost at Your Monthly Limit"}
        </AlertTitle>
        <AlertDescription className="text-amber-800">
          <p className="mb-3">
            {leadsThisMonth >= leadsLimit 
              ? `You've reached your limit of ${leadsLimit} inquiries/month. Upgrade to continue receiving leads.`
              : `You've used ${leadsThisMonth} of ${leadsLimit} free inquiries this month. Upgrade to get unlimited access.`}
          </p>
          <Button 
            onClick={() => navigate("/pricing")} 
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            <TrendingUp className="mr-2 h-4 w-4" />
            Upgrade Now
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (currentTier === "free" && missedLeads > 5) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertCircle className="h-5 w-5 text-red-600" />
        <AlertTitle className="text-red-900 font-bold flex items-center gap-2">
          You Missed {missedLeads} Inquiries Last Month
          <Badge variant="destructive" className="ml-2">Lost Opportunities</Badge>
        </AlertTitle>
        <AlertDescription className="text-red-800">
          <p className="mb-3">
            {missedLeads} students tried to reach you but couldn't because you hit your free plan limit. 
            That's potentially ₹{(missedLeads * 5000).toLocaleString()} in lost revenue!
          </p>
          <Button 
            onClick={() => navigate("/pricing")} 
            variant="destructive"
            className="bg-red-600 hover:bg-red-700"
          >
            <Crown className="mr-2 h-4 w-4" />
            Upgrade to Never Miss a Lead
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (currentTier === "basic" && leadsLimit && leadsThisMonth >= leadsLimit * 0.9) {
    return (
      <Alert className="border-blue-200 bg-blue-50">
        <Zap className="h-5 w-5 text-blue-600" />
        <AlertTitle className="text-blue-900 font-bold">
          Approaching Your Monthly Limit
        </AlertTitle>
        <AlertDescription className="text-blue-800">
          <p className="mb-3">
            You're at {leadsThisMonth} of {leadsLimit} inquiries. Upgrade to Premium for unlimited inquiries 
            and advanced features like real-time notifications and CRM integration.
          </p>
          <Button 
            onClick={() => navigate("/pricing")} 
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <TrendingUp className="mr-2 h-4 w-4" />
            Upgrade to Premium
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // No upgrade prompt needed
  return null;
}
