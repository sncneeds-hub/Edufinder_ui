// Pricing plans data for EduFinder India monetization

export interface PricingFeature {
  name: string;
  included: boolean;
  description?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  price: {
    monthly: number;
    annual: number;
    currency: string;
  };
  badge?: string;
  features: PricingFeature[];
  limitations?: string[];
  cta: {
    text: string;
    variant: 'default' | 'outline' | 'secondary';
  };
  popular?: boolean;
  targetAudience: string;
  roi: string;
}

export const pricingPlans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Get discovered at zero cost',
    price: {
      monthly: 0,
      annual: 0,
      currency: 'INR',
    },
    targetAudience: 'Small institutions, schools just starting digital presence',
    roi: 'Build your digital presence without any investment',
    features: [
      { name: 'Basic listing in directory', included: true },
      { name: 'Institution profile page', included: true },
      { name: 'Basic description (200 words)', included: true },
      { name: 'Course list (up to 5 courses)', included: true },
      { name: '3 images', included: true },
      { name: 'Appears in search results', included: true },
      { name: 'Basic contact form', included: true },
      { name: 'Up to 10 inquiries/month', included: true, description: 'Limited lead volume' },
      { name: 'Featured placements', included: false },
      { name: 'Analytics dashboard', included: false },
      { name: 'Lead tracking', included: false },
      { name: 'Priority support', included: false },
    ],
    limitations: [
      'No featured placements',
      'Lower search ranking',
      'Limited to 10 inquiries/month',
      'Standard support only',
    ],
    cta: {
      text: 'Get Started Free',
      variant: 'outline',
    },
  },
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Essential visibility & lead management',
    price: {
      monthly: 2999,
      annual: 29999,
      currency: 'INR',
    },
    badge: 'Most Popular',
    popular: true,
    targetAudience: 'Established schools, small colleges, coaching centers',
    roi: 'Average 50-80 quality inquiries/month worth ₹5,000-8,000 per admission',
    features: [
      { name: 'Everything in FREE', included: true },
      { name: 'Enhanced profile with unlimited content', included: true },
      { name: 'Unlimited course listings', included: true },
      { name: '15 images + 2 video embeds', included: true },
      { name: 'Facilities showcase', included: true },
      { name: 'Accreditation badges', included: true },
      { name: '"Verified" badge', included: true },
      { name: 'Higher search ranking', included: true },
      { name: 'City-level featured (rotating)', included: true },
      { name: 'Up to 100 inquiries/month', included: true },
      { name: 'Email notifications for leads', included: true },
      { name: 'Basic lead export (CSV)', included: true },
      { name: 'Basic analytics dashboard', included: true, description: 'Views, clicks, search terms' },
      { name: 'Advanced analytics', included: false },
      { name: 'CRM integration', included: false },
      { name: 'Priority support', included: false },
    ],
    cta: {
      text: 'Start Basic Plan',
      variant: 'default',
    },
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Maximum visibility & advanced tools',
    price: {
      monthly: 9999,
      annual: 99999,
      currency: 'INR',
    },
    badge: 'Best Value',
    targetAudience: 'Top colleges, universities, professional institutions',
    roi: 'Premium partners see 3-5x lead increase, averaging 200-300 inquiries/month',
    features: [
      { name: 'Everything in BASIC', included: true },
      { name: 'Homepage featured slot', included: true },
      { name: 'Category page top placement', included: true },
      { name: 'State-level featured', included: true },
      { name: '"Premium Partner" badge', included: true },
      { name: 'Unlimited inquiries', included: true },
      { name: 'Real-time notifications (WhatsApp/SMS)', included: true },
      { name: 'Lead scoring & qualification', included: true },
      { name: 'CRM integration (webhook)', included: true },
      { name: 'Detailed lead reports', included: true },
      { name: 'Competitor benchmarking', included: true },
      { name: 'Student journey tracking', included: true },
      { name: 'Source attribution', included: true },
      { name: 'Monthly performance reports', included: true },
      { name: 'Custom landing pages', included: true },
      { name: '2 blog posts/month', included: true, description: 'Content marketing' },
      { name: 'Social media integration', included: true },
      { name: 'Newsletter inclusion (50k subscribers)', included: true },
      { name: 'Dedicated account manager', included: true },
      { name: '24/7 phone support', included: true },
    ],
    cta: {
      text: 'Go Premium',
      variant: 'default',
    },
  },
  {
    id: 'featured',
    name: 'Featured',
    tagline: 'Enterprise-grade dominance',
    price: {
      monthly: 29999,
      annual: 299999,
      currency: 'INR',
    },
    badge: 'Enterprise',
    targetAudience: 'Top-tier universities, international institutions, education groups',
    roi: 'Enterprise partners dominate category with 500+ monthly inquiries, proven 10x ROI',
    features: [
      { name: 'Everything in PREMIUM', included: true },
      { name: 'Guaranteed homepage hero slot', included: true },
      { name: 'Top search results position', included: true },
      { name: 'National-level featured', included: true },
      { name: 'Multiple location listings', included: true, description: 'For education groups' },
      { name: '"Top Ranked" badge', included: true },
      { name: 'Unlimited inquiries', included: true },
      { name: 'Advanced lead routing', included: true },
      { name: 'Multi-campus management', included: true },
      { name: 'API access', included: true, description: 'Custom integrations' },
      { name: 'Dedicated lead manager', included: true },
      { name: 'Custom reports', included: true },
      { name: 'Predictive analytics', included: true },
      { name: 'Market intelligence', included: true },
      { name: 'ROI tracking per campaign', included: true },
      { name: '8 blog posts/month', included: true },
      { name: 'Featured interviews', included: true },
      { name: 'Video spotlight', included: true },
      { name: 'Press release distribution', included: true },
      { name: 'Exclusive webinars', included: true },
      { name: 'Dedicated success team', included: true },
      { name: 'Quarterly strategy reviews', included: true },
      { name: 'Priority feature requests', included: true },
      { name: 'Custom branding options', included: true },
    ],
    cta: {
      text: 'Contact Sales',
      variant: 'default',
    },
  },
];

// Pay-per-lead pricing structure
export interface PPLPricing {
  category: string;
  pricePerLead: number;
  description: string;
}

export const pplPricing: PPLPricing[] = [
  {
    category: 'Kindergarten/Primary',
    pricePerLead: 150,
    description: 'Pre-primary and primary school inquiries',
  },
  {
    category: 'Secondary School',
    pricePerLead: 250,
    description: 'Middle and high school inquiries',
  },
  {
    category: 'UG Degree',
    pricePerLead: 350,
    description: 'Undergraduate college inquiries',
  },
  {
    category: 'PG/Professional',
    pricePerLead: 500,
    description: 'Postgraduate and professional course inquiries',
  },
  {
    category: 'Foreign University',
    pricePerLead: 800,
    description: 'International university inquiries',
  },
];

// Featured placement add-ons
export interface FeaturedPlacement {
  id: string;
  name: string;
  price: number;
  period: string;
  impressions: string;
  description: string;
}

export const featuredPlacements: FeaturedPlacement[] = [
  {
    id: 'homepage-hero',
    name: 'Homepage Hero Banner',
    price: 15000,
    period: 'week',
    impressions: '~500,000/week',
    description: 'Prime desktop + mobile placement at the top of homepage',
  },
  {
    id: 'category-featured',
    name: 'Category Page Featured',
    price: 5000,
    period: 'week',
    impressions: '~50,000/week',
    description: 'Top 3 slots in category page with highlighted border',
  },
  {
    id: 'search-sponsored',
    name: 'Search Results Sponsored',
    price: 3000,
    period: 'week',
    impressions: '~20,000/week',
    description: 'Top slot for specific keywords with sponsored tag',
  },
  {
    id: 'location-featured',
    name: 'City/State Featured',
    price: 2000,
    period: 'week',
    impressions: 'varies',
    description: 'Local visibility boost for regional institutions',
  },
];

// Sponsored content options
export interface SponsoredContent {
  id: string;
  name: string;
  price: number;
  description: string;
  includes: string[];
}

export const sponsoredContent: SponsoredContent[] = [
  {
    id: 'blog-post',
    name: 'Sponsored Blog Post',
    price: 10000,
    description: 'SEO-optimized article published on EduFinder blog',
    includes: [
      '1000+ words',
      'SEO optimized',
      'Social media promotion',
      'Clearly marked as sponsored',
    ],
  },
  {
    id: 'institution-spotlight',
    name: 'Institution Spotlight',
    price: 25000,
    description: 'Video interview + written profile feature',
    includes: [
      'Video interview',
      'Written profile',
      'Homepage feature for 1 week',
      'Email newsletter inclusion',
      'Social media campaign',
    ],
  },
  {
    id: 'webinar',
    name: 'Expert Webinar',
    price: 50000,
    description: 'Co-branded webinar with lead generation',
    includes: [
      'Co-branded event',
      'Lead generation',
      'Recorded and published',
      'Email promotion to 50k users',
      'Q&A session',
    ],
  },
];

// Comparison data for conversion
export interface ComparisonMetric {
  metric: string;
  free: string;
  basic: string;
  premium: string;
  featured: string;
}

export const planComparison: ComparisonMetric[] = [
  {
    metric: 'Monthly Inquiries',
    free: 'Up to 10',
    basic: 'Up to 100',
    premium: 'Unlimited',
    featured: 'Unlimited',
  },
  {
    metric: 'Search Ranking',
    free: 'Standard',
    basic: 'Higher',
    premium: 'Top 5',
    featured: 'Guaranteed #1',
  },
  {
    metric: 'Featured Placements',
    free: 'None',
    basic: 'City-level',
    premium: 'State-level',
    featured: 'National',
  },
  {
    metric: 'Analytics',
    free: 'None',
    basic: 'Basic',
    premium: 'Advanced',
    featured: 'Enterprise',
  },
  {
    metric: 'Support',
    free: 'Email only',
    basic: 'Email + Chat',
    premium: 'Phone + Dedicated Manager',
    featured: 'Dedicated Team',
  },
  {
    metric: 'Content Marketing',
    free: 'None',
    basic: 'None',
    premium: '2 posts/month',
    featured: '8 posts/month',
  },
];
