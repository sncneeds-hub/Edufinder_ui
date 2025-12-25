import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Crown, 
  TrendingUp, 
  Users, 
  Award, 
  Calendar, 
  CreditCard, 
  ArrowRight,
  Check,
  AlertCircle,
  Sparkles,
  BarChart3,
} from 'lucide-react';
import { Subscription, SubscriptionTier, getSubscriptionFeatures, getSubscriptionPrice } from '@/types/monetization';

interface SubscriptionManagerProps {
  subscription: Subscription;
  leadStats?: {
    currentMonth: number;
    limit: number | null;
  };
  onUpgrade: (tier: SubscriptionTier) => void;
}

export function SubscriptionManager({ subscription, leadStats, onUpgrade }: SubscriptionManagerProps) {
  const features = getSubscriptionFeatures(subscription.tier);
  const isNearLimit = leadStats && leadStats.limit && leadStats.currentMonth >= leadStats.limit * 0.8;
  const isAtLimit = leadStats && leadStats.limit && leadStats.currentMonth >= leadStats.limit;

  const tierInfo = {
    free: { icon: Users, color: 'text-muted-foreground', bg: 'bg-muted' },
    basic: { icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10' },
    premium: { icon: Award, color: 'text-secondary', bg: 'bg-secondary/10' },
    featured: { icon: Crown, color: 'text-accent', bg: 'bg-accent/10' },
  };

  const currentTierInfo = tierInfo[subscription.tier];
  const TierIcon = currentTierInfo.icon;

  const nextTier: SubscriptionTier | null = 
    subscription.tier === 'free' ? 'basic' :
    subscription.tier === 'basic' ? 'premium' :
    subscription.tier === 'premium' ? 'featured' : null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Current Subscription Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${currentTierInfo.bg}`}>
                <TierIcon className={`w-5 h-5 ${currentTierInfo.color}`} />
              </div>
              <div>
                <CardTitle className="text-2xl capitalize">{subscription.tier} Plan</CardTitle>
                <CardDescription>
                  {subscription.status === 'trial' && 'Trial Period • '}
                  {subscription.status === 'active' ? 'Active' : 
                   subscription.status === 'cancelled' ? 'Cancelled (Valid until end date)' :
                   'Expired'}
                </CardDescription>
              </div>
            </div>
            
            <Badge variant={
              subscription.status === 'active' ? 'default' :
              subscription.status === 'trial' ? 'secondary' :
              'destructive'
            }>
              {subscription.status}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Billing Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-muted-foreground mb-1">Billing Period</div>
              <div className="font-semibold capitalize">{subscription.billingPeriod}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-1">Amount</div>
              <div className="font-semibold">
                ₹{subscription.amount.toLocaleString('en-IN')}/{subscription.billingPeriod === 'monthly' ? 'mo' : 'yr'}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-1">Next Billing</div>
              <div className="font-semibold">
                {subscription.nextBillingDate ? formatDate(subscription.nextBillingDate) : 'N/A'}
              </div>
            </div>
          </div>

          <Separator />

          {/* Plan Details */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Your Plan Includes
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium">
                    {features.inquiriesLimit ? `${features.inquiriesLimit} inquiries/month` : 'Unlimited inquiries'}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium">{features.profileImages} profile images</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium">{features.analytics} analytics</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium capitalize">{features.support} support</div>
                </div>
              </div>
              {features.featured && (
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <div className="font-medium">Featured placements</div>
                  </div>
                </div>
              )}
              {features.contentMarketing > 0 && (
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <div className="font-medium">{features.contentMarketing} blog posts/month</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Lead Usage (if applicable) */}
          {leadStats && features.inquiriesLimit && (
            <>
              <Separator />
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Monthly Lead Usage
                  </h3>
                  <span className="text-sm text-muted-foreground">
                    {leadStats.currentMonth} / {leadStats.limit}
                  </span>
                </div>
                <Progress 
                  value={(leadStats.currentMonth / leadStats.limit!) * 100} 
                  className="h-2"
                />
                {isAtLimit && (
                  <Alert className="mt-3" variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      You've reached your monthly lead limit. Upgrade to receive more inquiries.
                    </AlertDescription>
                  </Alert>
                )}
                {isNearLimit && !isAtLimit && (
                  <Alert className="mt-3">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      You're close to your monthly limit. Consider upgrading to avoid missing leads.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </>
          )}
        </CardContent>

        <CardFooter className="flex gap-3">
          <Button variant="outline" className="flex-1">
            <Calendar className="w-4 h-4 mr-2" />
            View Billing History
          </Button>
          <Button variant="outline" className="flex-1">
            <CreditCard className="w-4 h-4 mr-2" />
            Update Payment Method
          </Button>
        </CardFooter>
      </Card>

      {/* Upgrade Suggestion */}
      {nextTier && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-xl">Unlock More Growth</CardTitle>
            <CardDescription>
              Upgrade to {nextTier.charAt(0).toUpperCase() + nextTier.slice(1)} and get more leads, better visibility, and advanced tools.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Current vs Next Tier comparison */}
              <div>
                <div className="text-sm text-muted-foreground mb-2">What You Have Now</div>
                <div className="space-y-1 text-sm">
                  <div>• {features.inquiriesLimit || 'Unlimited'} inquiries/month</div>
                  <div>• {features.analytics} analytics</div>
                  <div>• {features.support} support</div>
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-2">What You'll Get</div>
                {nextTier && (() => {
                  const nextFeatures = getSubscriptionFeatures(nextTier);
                  return (
                    <div className="space-y-1 text-sm font-medium">
                      <div>• {nextFeatures.inquiriesLimit || 'Unlimited'} inquiries/month</div>
                      <div>• {nextFeatures.analytics} analytics</div>
                      <div>• {nextFeatures.support} support</div>
                      {nextFeatures.featured && <div>• Featured placements</div>}
                    </div>
                  );
                })()}
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">
                  ₹{getSubscriptionPrice(nextTier, 'monthly').toLocaleString('en-IN')}/mo
                </div>
                <div className="text-sm text-muted-foreground">
                  or ₹{getSubscriptionPrice(nextTier, 'annual').toLocaleString('en-IN')}/year (save 17%)
                </div>
              </div>
              <Button onClick={() => onUpgrade(nextTier)} size="lg">
                Upgrade Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
