import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getInstitutionById, Institution } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MapPin, Star, Globe, Phone, Mail, CheckCircle2, Download, Share2, Loader2, MessageSquare, Send, Award, FileText, Languages, ArrowRight, Home } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { getReviewsByInstitutionId, Review } from "@/lib/db";
import { SEO } from "@/components/SEO";
import { LeadCaptureForm } from "@/components/monetization/LeadCaptureForm";
import { useAuth } from "@/contexts/AuthContext";
import { GoogleMapEmbed } from "@/components/maps/GoogleMapEmbed";
import { SocialShareButtons } from "@/components/social/SocialShareButtons";
import { SocialMediaLinks } from "@/components/social/SocialMediaLinks";
import { WeatherWidget } from "@/components/weather/WeatherWidget";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { ReviewStats } from "@/components/reviews/ReviewStats";
import { ReviewList } from "@/components/reviews/ReviewList";
import { analyticsTracker } from "@/lib/analytics-tracker";

// Helper for SEO URLs
const getCategorySlug = (category: string) => {
  const map: Record<string, string> = {
    'School': 'schools',
    'College': 'colleges',
    'University': 'universities',
    'Professional': 'professional',
    'Foreign': 'foreign',
    'Online': 'online'
  };
  return map[category] || category.toLowerCase();
};

export function InstitutionPage() {
  const { id } = useParams();
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const [sortBy, setSortBy] = useState("newest");
  const [filterRating, setFilterRating] = useState("all");
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);

  const loadReviews = async () => {
    if (!id) return;
    try {
      const reviewsData = await getReviewsByInstitutionId(id);
      setReviews(reviewsData as any);
      setFilteredReviews(reviewsData as any);
    } catch (error) {
      console.error("Error loading reviews:", error);
    }
  };

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        const [instData, reviewsData] = await Promise.all([
          getInstitutionById(id),
          getReviewsByInstitutionId(id)
        ]);
        setInstitution(instData);
        setReviews(reviewsData as any);
        setFilteredReviews(reviewsData as any);
        
        // Log profile view
        if (instData) {
          analyticsTracker.logEvent(id, 'view', 'direct');
        }
      } catch (error) {
        console.error("Error loading institution data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  useEffect(() => {
    let result = [...reviews];

    // Filter by rating
    if (filterRating !== "all") {
      const rating = parseInt(filterRating);
      result = result.filter(r => Math.floor(r.rating) === rating);
    }

    // Sort
    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sortBy === "helpful") {
      result.sort((a, b) => b.helpfulVotes - a.helpfulVotes);
    } else if (sortBy === "highest") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "lowest") {
      result.sort((a, b) => a.rating - b.rating);
    }

    setFilteredReviews(result);
  }, [reviews, sortBy, filterRating]);

  const handleReviewSuccess = async () => {
    if (!id) return;
    const updatedReviews = await getReviewsByInstitutionId(id);
    setReviews(updatedReviews as any);
    setIsReviewFormOpen(false);
  };

  if (isLoading) {
    return (
      <div className="container py-40 flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading institution details...</p>
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-bold">Institution Not Found</h1>
        <Link to="/" className="text-primary hover:underline mt-4 block">Return Home</Link>
      </div>
    );
  }

  // Get site URL dynamically
  const getSiteUrl = () => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return 'https://edufinder-india-v2-qew6u5m8.sites.blink.new';
  };

  const siteUrl = getSiteUrl();

  // Structured data for institution
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": institution.name,
    "description": institution.description,
    "url": `${siteUrl}/institution/${institution.id}`,
    "image": institution.image,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": institution.location.city,
      "addressRegion": institution.location.state,
      "addressCountry": institution.location.country
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": institution.rating,
      "reviewCount": institution.reviewCount
    },
    "offers": {
      "@type": "Offer",
      "price": institution.fees.min,
      "priceCurrency": institution.fees.currency
    }
  };

  const categorySlug = getCategorySlug(institution.category);

  return (
    <div>
      <SEO
        title={`${institution.name} - ${institution.type} in ${institution.location.city}`}
        description={`${institution.description} Courses offered: ${institution.courses.slice(0, 3).join(", ")}. Rating: ${institution.rating}/5. Fees: ${institution.fees.currency} ${institution.fees.min}-${institution.fees.max}/${institution.fees.period}`}
        keywords={`${institution.name}, ${institution.type}, ${institution.category}, ${institution.location.city}, ${institution.courses.join(", ")}`}
        url={`/institution/${institution.id}`}
        image={institution.image}
        structuredData={structuredData}
        schemaType="EducationalOrganization"
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: institution.category + 's', item: `/${categorySlug}` },
          { name: institution.location.city, item: `/${categorySlug}/${institution.location.city.toLowerCase()}` },
          { name: institution.name, item: `/institution/${institution.id}` }
        ]}
      />
      {/* Header Banner */}
      <div className="relative overflow-hidden border-b">
        <div className="absolute inset-0 z-0">
          <img 
            src={institution.image} 
            alt={institution.name} 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 to-background" />
        </div>
        
        <div className="container relative z-10 px-4 md:px-6 py-12 md:py-20">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-2xl border bg-white p-4 shrink-0 shadow-2xl overflow-hidden animate-fade-in">
              <img src={institution.logo} alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex-1 space-y-4 animate-fade-in [animation-delay:200ms]">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-bold px-3 py-1">
                  {institution.category}
                </Badge>
                <Badge variant="secondary" className="bg-secondary/10 text-secondary border-none font-bold px-3 py-1">
                  {institution.type}
                </Badge>
                {institution.isFeatured && (
                  <Badge className="bg-accent text-accent-foreground border-none font-bold px-3 py-1 shadow-md">
                    Featured
                  </Badge>
                )}
              </div>
              <h1 className="text-4xl md:text-6xl font-heading font-extrabold text-foreground tracking-tight">{institution.name}</h1>
                <div className="flex flex-wrap gap-6 text-sm md:text-base text-muted-foreground">
                <div className="flex items-center gap-2 font-medium">
                  <MapPin className="h-5 w-5 text-primary" />
                  {institution.location.city}, {institution.location.state}, {institution.location.country}
                </div>
                {institution.ranking && (
                  <div className="flex items-center gap-2 text-primary font-bold bg-primary/5 px-3 py-1 rounded-full">
                    <Award className="h-5 w-5" />
                    Global Rank: #{institution.ranking}
                  </div>
                )}
                {institution.mode && (
                  <div className="flex items-center gap-2 font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full text-xs uppercase tracking-wider">
                    <Languages className="h-4 w-4" />
                    {institution.mode} Mode
                  </div>
                )}
                <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full text-slate-900 font-bold">
                  <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
                  {institution.rating}
                  <span className="font-medium text-slate-500 text-sm ml-1">({institution.reviewCount} Reviews)</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-4 w-full md:w-auto animate-fade-in [animation-delay:400ms]">
              <LeadCaptureForm 
                institutionId={institution.id}
                institutionName={institution.name}
                institutionEmail={institution.email}
                courses={institution.courses}
                trigger={
                  <Button size="xl" className="w-full md:w-auto font-bold text-lg shadow-elegant hover:scale-[1.02] transition-all px-10">
                    Apply Now
                  </Button>
                }
                source="apply-now-button"
              />
              <div className="flex gap-2 w-full">
                <Button variant="outline" className="flex-1 rounded-xl h-12 font-bold border-2">
                  <Download className="mr-2 h-4 w-4" /> Brochure
                </Button>
                <SocialShareButtons
                  url={`${siteUrl}/institution/${institution.id}`}
                  title={`${institution.name} - ${institution.type} in ${institution.location.city}`}
                  description={institution.description}
                  variant="icon"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <Tabs defaultValue="about" className="w-full">
              <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
                <TabsTrigger value="about" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6">About</TabsTrigger>
                <TabsTrigger value="courses" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6">Courses</TabsTrigger>
                <TabsTrigger value="facilities" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6">Facilities</TabsTrigger>
                <TabsTrigger value="reviews" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6">Reviews</TabsTrigger>
              </TabsList>
              
              <TabsContent value="about" className="mt-6 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold font-heading mb-4">About the Institution</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {institution.description} Founded with a vision to provide world-class education, {institution.name} has consistently ranked among the top institutions in the country. With state-of-the-art infrastructure and highly qualified faculty, we ensure holistic development for every student.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Accreditation</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {institution.accreditation.map(acc => (
                          <li key={acc} className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-green-500" /> {acc}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                  {institution.category === "Foreign" && institution.testRequirements && (
                    <Card className="border-primary/20 bg-primary/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center">
                          <Languages className="h-5 w-5 mr-2 text-primary" />
                          Admission Requirements
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="bg-white p-2 rounded border shadow-sm">
                            <p className="text-muted-foreground text-xs uppercase font-bold">IELTS</p>
                            <p className="font-bold text-lg">{institution.testRequirements.ielts}</p>
                          </div>
                          <div className="bg-white p-2 rounded border shadow-sm">
                            <p className="text-muted-foreground text-xs uppercase font-bold">TOEFL</p>
                            <p className="font-bold text-lg">{institution.testRequirements.toefl}</p>
                          </div>
                          {institution.testRequirements.gre && (
                            <div className="col-span-2 bg-white p-2 rounded border shadow-sm">
                              <p className="text-muted-foreground text-xs uppercase font-bold">Entrance Exams</p>
                              <p className="font-bold">GRE/GMAT Recommended</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  {institution.visaInfo && (
                    <Card className="col-span-1 md:col-span-2 border-orange-200 bg-orange-50">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center text-orange-700">
                          <FileText className="h-5 w-5 mr-2" />
                          Visa Guidance
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-orange-900 font-medium">{institution.visaInfo}</p>
                        <Button variant="link" className="p-0 h-auto text-orange-700 font-bold mt-2 hover:no-underline underline">
                          Learn about Student Visa Process <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Highlights</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• 50+ Years of Excellence</li>
                        <li>• 100% Placement Assistance</li>
                        <li>• Global University Tie-ups</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="courses" className="mt-6">
                <h2 className="text-2xl font-bold font-heading mb-6">Courses Offered</h2>
                <div className="grid gap-4">
                  {institution.courses.map((course) => (
                    <Card key={course}>
                      <CardHeader>
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-lg">{course}</CardTitle>
                          <Badge variant="secondary">Full Time</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Duration: 3-4 Years • Type: Degree
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="facilities" className="mt-6">
                <h2 className="text-2xl font-bold font-heading mb-6">Campus Facilities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {institution.facilities.map((facility) => (
                    <div key={facility} className="flex items-center gap-3 p-4 border rounded-lg bg-slate-50">
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                      <span className="font-medium">{facility}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold font-heading">Student Reviews</h2>
                    <p className="text-sm text-muted-foreground">Authentic experiences from current and past students</p>
                  </div>
                  <Dialog open={isReviewFormOpen} onOpenChange={setIsReviewFormOpen}>
                    <DialogTrigger asChild>
                      <Button className="gap-2 shadow-elegant font-bold">
                        <MessageSquare className="h-4 w-4" /> Write a Review
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-black">Share Your Experience</DialogTitle>
                        <p className="text-sm text-muted-foreground">Your feedback helps thousands of students make the right choice for their future.</p>
                      </DialogHeader>
                      <ReviewForm 
                        institutionId={institution.id} 
                        onSuccess={() => {
                          setIsReviewFormOpen(false);
                          loadReviews();
                        }} 
                      />
                    </DialogContent>
                  </Dialog>
                </div>

                <ReviewStats reviews={reviews} />
                
                <ReviewList 
                  reviews={reviews} 
                  onUpdate={loadReviews}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Weather Widget */}
            <WeatherWidget city={institution.location.city} country={institution.location.country} />
            
            {/* Google Map */}
            <GoogleMapEmbed
              address={institution.location.address}
              city={institution.location.city}
              state={institution.location.state}
              country={institution.location.country}
              institutionName={institution.name}
            />
            
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary shrink-0" />
                  <p>{institution.location.address}, {institution.location.city}, {institution.location.country}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-primary shrink-0" />
                  <a href="#" className="hover:underline text-primary">www.example.com</a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary shrink-0" />
                  <span>+91 12345 67890</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-primary shrink-0" />
                  <span>admissions@example.com</span>
                </div>
                <Separator className="my-2" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Follow Us</p>
                  <SocialMediaLinks
                    links={{
                      website: "https://example.com",
                      facebook: "https://facebook.com/example",
                      twitter: "https://twitter.com/example",
                      instagram: "https://instagram.com/example",
                      linkedin: "https://linkedin.com/company/example",
                      youtube: "https://youtube.com/@example",
                    }}
                    variant="horizontal"
                    size="sm"
                  />
                </div>
                {institution.hasHostel && (
                  <div className="flex items-center gap-3 p-3 bg-secondary/5 rounded-lg border border-secondary/20">
                    <Home className="h-5 w-5 text-secondary shrink-0" />
                    <div className="flex flex-col">
                      <span className="font-bold text-secondary text-xs uppercase tracking-wider">Hostel Facility</span>
                      <span className="text-xs text-muted-foreground">Campus accommodation available</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-primary">Fees Structure</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary mb-1">
                  {institution.fees.currency === "INR" ? "₹" : "$"}{institution.fees.min.toLocaleString()} 
                  <span className="text-lg font-normal text-muted-foreground text-foreground/70"> - {institution.fees.max.toLocaleString()}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-4">Per {institution.fees.period}</p>
                <Separator className="bg-primary/20 mb-4" />
                <p className="text-xs text-muted-foreground">
                  *Fees are approximate and subject to change. Contact institution for exact details.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
