
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, Zap, TrendingUp, Award, Crown, ArrowRight, Users, BarChart3, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { SEO } from '@/components/SEO';
import { pricingPlans, pplPricing, featuredPlacements, sponsoredContent, planComparison, PricingPlan } from '@/data/pricing-plans';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { SubscriptionRequestDialog } from '@/components/monetization/SubscriptionRequestDialog';

export default function PricingPage() {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('annual');
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleUpgrade = (plan: PricingPlan) => {
    if (plan.id === 'free') {
      navigate('/signup');
      return;
    }

    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login as an institution admin to upgrade your plan.",
      });
      navigate('/login?redirect=/pricing');
      return;
    }

    if (user?.role !== 'institution-admin' && user?.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "Only institution administrators can upgrade plans.",
        variant: "destructive",
      });
      return;
    }

    setSelectedPlan(plan);
    setDialogOpen(true);
  };

  const formatPrice = (monthly: number, annual: number) => {
    if (monthly === 0) return 'Free';
    
    if (billingPeriod === 'monthly') {
      return `₹${monthly.toLocaleString('en-IN')}/mo`;
    }
    
    const annualMonthly = Math.round(annual / 12);
    const savings = Math.round(((monthly * 12 - annual) / (monthly * 12)) * 100);
    
    return (
      <div className="flex flex-col items-start">
        <div className="text-3xl font-bold">₹{annualMonthly.toLocaleString('en-IN')}/mo</div>
        <div className="text-sm text-muted-foreground">
          Billed annually (₹{annual.toLocaleString('en-IN')})
        </div>
        <Badge variant="secondary" className="mt-1">Save {savings}%</Badge>
      </div>
    );
  };

  const planIcons = {
    free: Users,
    basic: TrendingUp,
    premium: Award,
    featured: Crown,
  };

  return (
    <>
      <SEO 
        title="Pricing Plans - EduFinder India"
        description="Choose the perfect plan to showcase your institution. From free listings to enterprise solutions with advanced analytics and maximum visibility."
        path="/pricing"
      />
      
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/5 to-primary/5">
        {/* Hero Section */}
        <section className="pt-24 pb-12 px-4">
          <div className="container mx-auto max-w-6xl text-center">
            <Badge variant="secondary" className="mb-4">
              <Zap className="w-3 h-3 mr-1" />
              Simple, Transparent Pricing
            </Badge>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Plans That Grow With Your Institution
            </h1>
            
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Get discovered by millions of students. Pay only for results. No hidden fees.
            </p>

            {/* Billing Toggle */}
            <div className="inline-flex items-center gap-4 bg-card p-2 rounded-lg shadow-sm border">
              <button
                onClick={() => setBillingPeriod('monthly')}
                className={`px-6 py-2 rounded-md font-medium transition-all ${
                  billingPeriod === 'monthly'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingPeriod('annual')}
                className={`px-6 py-2 rounded-md font-medium transition-all ${
                  billingPeriod === 'annual'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Annual
                <Badge variant="secondary" className="ml-2">Save 17%</Badge>
              </button>
            </div>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="pb-16 px-4">
          <div className="container mx-auto max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pricingPlans.map((plan) => {
                const Icon = planIcons[plan.id as keyof typeof planIcons];
                
                return (
                  <Card
                    key={plan.id}
                    className={`relative hover-lift ${
                      plan.popular
                        ? 'border-primary shadow-elegant ring-2 ring-primary/20'
                        : ''
                    }`}
                  >
                    {plan.badge && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-gradient-to-r from-primary to-secondary text-primary-foreground">
                          {plan.badge}
                        </Badge>
                      </div>
                    )}

                    <CardHeader>
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`p-2 rounded-lg ${
                          plan.id === 'free' ? 'bg-muted' :
                          plan.id === 'basic' ? 'bg-primary/10' :
                          plan.id === 'premium' ? 'bg-secondary/10' :
                          'bg-accent/10'
                        }`}>
                          <Icon className={`w-5 h-5 ${
                            plan.id === 'free' ? 'text-muted-foreground' :
                            plan.id === 'basic' ? 'text-primary' :
                            plan.id === 'premium' ? 'text-secondary' :
                            'text-accent'
                          }`} />
                        </div>
                        <CardTitle className="text-2xl">{plan.name}</CardTitle>
                      </div>
                      
                      <CardDescription className="text-base">
                        {plan.tagline}
                      </CardDescription>

                      <div className="pt-4">
                        {typeof formatPrice(plan.price.monthly, plan.price.annual) === 'string' ? (
                          <div className="text-3xl font-bold">
                            {formatPrice(plan.price.monthly, plan.price.annual)}
                          </div>
                        ) : (
                          formatPrice(plan.price.monthly, plan.price.annual)
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* ROI Highlight */}
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-xs font-medium text-muted-foreground mb-1">Expected ROI</div>
                        <div className="text-sm font-medium">{plan.roi}</div>
                      </div>

                      {/* Features */}
                      <div className="space-y-2">
                        {plan.features.slice(0, 8).map((feature, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm">
                            {feature.included ? (
                              <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            ) : (
                              <X className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                            )}
                            <div>
                              <span className={feature.included ? '' : 'text-muted-foreground'}>
                                {feature.name}
                              </span>
                              {feature.description && (
                                <div className="text-xs text-muted-foreground">
                                  {feature.description}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                        
                        {plan.features.length > 8 && (
                          <div className="text-xs text-muted-foreground italic pt-1">
                            + {plan.features.length - 8} more features
                          </div>
                        )}
                      </div>
                    </CardContent>

                    <CardFooter>
                      <Button
                        variant={plan.cta.variant}
                        className="w-full"
                        size="lg"
                        onClick={() => handleUpgrade(plan)}
                      >
                        {plan.cta.text}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {selectedPlan && (
          <SubscriptionRequestDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            plan={selectedPlan}
            billingPeriod={billingPeriod}
          />
        )}

        {/* Detailed Comparison Table */}
        <section className="py-16 px-4 bg-card/50">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-3">Compare All Features</h2>
              <p className="text-muted-foreground">
                See exactly what you get with each plan
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-4 px-4 font-semibold">Feature</th>
                    {pricingPlans.map(plan => (
                      <th key={plan.id} className="text-center py-4 px-4 font-semibold">
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {planComparison.map((row, idx) => (
                    <tr key={idx} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4 font-medium">{row.metric}</td>
                      <td className="py-3 px-4 text-center text-sm text-muted-foreground">
                        {row.free}
                      </td>
                      <td className="py-3 px-4 text-center text-sm">{row.basic}</td>
                      <td className="py-3 px-4 text-center text-sm">{row.premium}</td>
                      <td className="py-3 px-4 text-center text-sm font-semibold text-primary">
                        {row.featured}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Additional Revenue Options */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-6xl">
            <Tabs defaultValue="ppl" className="w-full">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-8">
                <TabsTrigger value="ppl">Pay Per Lead</TabsTrigger>
                <TabsTrigger value="featured">Featured Ads</TabsTrigger>
                <TabsTrigger value="sponsored">Sponsored Content</TabsTrigger>
              </TabsList>

              {/* Pay Per Lead */}
              <TabsContent value="ppl" className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-3">Pay-Per-Lead Pricing</h2>
                  <p className="text-muted-foreground max-w-2xl mx-auto">
                    No monthly subscription. Pay only for verified, high-quality leads you receive.
                    Perfect for seasonal admissions.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pplPricing.map((item) => (
                    <Card key={item.category} className="hover-lift">
                      <CardHeader>
                        <CardTitle className="text-xl">{item.category}</CardTitle>
                        <CardDescription>{item.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-primary">
                          ₹{item.pricePerLead}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          per verified lead
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Shield className="w-6 h-6 text-primary shrink-0 mt-1" />
                      <div>
                        <h3 className="font-semibold mb-2">Lead Verification Guarantee</h3>
                        <p className="text-sm text-muted-foreground">
                          Every lead is verified with OTP and email confirmation. You only pay for
                          genuine inquiries with complete contact information. 48-hour claim window
                          with no charge for unclaimed leads.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Featured Placements */}
              <TabsContent value="featured" className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-3">Featured Placements</h2>
                  <p className="text-muted-foreground max-w-2xl mx-auto">
                    Boost your visibility with premium ad placements across the platform.
                    Perfect add-on for any subscription plan.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {featuredPlacements.map((placement) => (
                    <Card key={placement.id} className="hover-lift">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-xl mb-2">{placement.name}</CardTitle>
                            <CardDescription>{placement.description}</CardDescription>
                          </div>
                          <BarChart3 className="w-6 h-6 text-primary" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-baseline gap-2 mb-2">
                          <span className="text-3xl font-bold text-primary">
                            ₹{placement.price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-muted-foreground">/{placement.period}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {placement.impressions} impressions
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button variant="outline" className="w-full">
                          Add to Plan
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Sponsored Content */}
              <TabsContent value="sponsored" className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-3">Sponsored Content</h2>
                  <p className="text-muted-foreground max-w-2xl mx-auto">
                    Build authority and trust with content marketing. Reach 50,000+ engaged
                    students and parents through our platform.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {sponsoredContent.map((content) => (
                    <Card key={content.id} className="hover-lift">
                      <CardHeader>
                        <CardTitle className="text-xl">{content.name}</CardTitle>
                        <CardDescription>{content.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-primary mb-4">
                          ₹{content.price.toLocaleString('en-IN')}
                        </div>
                        
                        <Separator className="my-4" />
                        
                        <div className="space-y-2">
                          <div className="text-sm font-medium mb-2">Includes:</div>
                          {content.includes.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-sm">
                              <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button variant="outline" className="w-full">
                          Learn More
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Trust Section */}
        <section className="py-16 px-4 bg-primary/5">
          <div className="container mx-auto max-w-4xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-primary mb-2">5M+</div>
                <div className="text-sm text-muted-foreground">Monthly Student Visits</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-primary mb-2">50,000+</div>
                <div className="text-sm text-muted-foreground">Institutions Listed</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-primary mb-2">10x</div>
                <div className="text-sm text-muted-foreground">Average ROI</div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-4xl">
            <Card className="bg-gradient-to-br from-primary to-secondary text-primary-foreground">
              <CardContent className="p-8 md:p-12 text-center">
                <h2 className="text-3xl font-bold mb-4">
                  Ready to Grow Your Admissions?
                </h2>
                <p className="text-lg mb-6 opacity-90">
                  Join thousands of institutions already using EduFinder India to reach more students.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" variant="secondary">
                    Start Free Trial
                  </Button>
                  <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10">
                    Talk to Sales
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </>
  );
}
