import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, Globe, BookOpen, Banknote, Search as SearchIcon, MapPin, Award, Loader2, Landmark, ShieldCheck, FileText, HelpCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getInstitutions, Institution } from "@/lib/db";
import { SEO } from "@/components/SEO";

const COUNTRIES = [
  { name: "USA", image: "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80", universities: 150, students: "200k+" },
  { name: "UK", image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80", universities: 120, students: "100k+" },
  { name: "Canada", image: "https://images.unsplash.com/photo-1517935706615-2717063c2225?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80", universities: 90, students: "150k+" },
  { name: "Australia", image: "https://images.unsplash.com/photo-1523482580638-01c6906a26d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80", universities: 60, students: "80k+" },
  { name: "Germany", image: "https://images.unsplash.com/photo-1467269204594-9661b133dd2b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80", universities: 80, students: "50k+" },
  { name: "Singapore", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80", universities: 10, students: "20k+" },
];

const RESOURCES = [
  {
    title: "Visa Assistance",
    desc: "Complete guide on student visa application process for major countries.",
    icon: ShieldCheck,
    link: "/visa-guidance",
    color: "bg-blue-500"
  },
  {
    title: "Test Preparation",
    desc: "Resources and tips for IELTS, TOEFL, GRE, and GMAT exams.",
    icon: FileText,
    link: "/test-prep",
    color: "bg-green-500"
  },
  {
    title: "Scholarships",
    desc: "Find national and international scholarships for Indian students.",
    icon: Star,
    link: "/scholarships",
    color: "bg-purple-500"
  },
  {
    title: "Education Loans",
    desc: "Compare education loan offers from top Indian banks and NBFCs.",
    icon: Landmark,
    link: "/education-loans",
    color: "bg-orange-500"
  }
];

const VISA_INFO: Record<string, { requirement: string; processing: string; cost: string }> = {
  "USA": { requirement: "F-1 Student Visa, I-20 Form", processing: "3-5 weeks", cost: "$510 (SEVIS + Visa)" },
  "UK": { requirement: "Student Route Visa, CAS", processing: "3 weeks", cost: "£490 + IHS Surcharge" },
  "Canada": { requirement: "Study Permit, CAQ (Quebec)", processing: "8-12 weeks", cost: "CAD 150" },
  "Australia": { requirement: "Student Visa (Subclass 500)", processing: "4-6 weeks", cost: "AUD 710" },
  "Germany": { requirement: "National Student Visa", processing: "4-8 weeks", cost: "€75" },
  "Singapore": { requirement: "Student's Pass", processing: "2-4 weeks", cost: "SGD 90" },
};

export function ForeignPage() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const data = await getInstitutions({ category: "Foreign", limit: 100 });
        setInstitutions(data);
      } catch (error) {
        console.error("Error loading foreign institutions:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredInstitutions = useMemo(() => {
    return institutions.filter(i => {
      const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           i.location.country.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCountry = selectedCountry ? i.location.country === selectedCountry : true;
      return matchesSearch && matchesCountry;
    });
  }, [institutions, searchQuery, selectedCountry]);

  const rankedInstitutions = useMemo(() => {
    return [...institutions].filter(i => i.ranking).sort((a, b) => (a.ranking || 0) - (b.ranking || 0));
  }, [institutions]);

  return (
    <>
      <SEO
        title="Study Abroad - Top Foreign Universities for Indian Students"
        description="Explore top-ranked universities worldwide. Find information about studying in USA, UK, Canada, Australia, Germany, Singapore. Complete visa and admission guidance."
        keywords="study abroad, foreign universities, USA universities, UK universities, Canada universities, student visa, IELTS, TOEFL, GRE"
        type="website"
      />
      <div className="font-body bg-slate-50/50">
      {/* Hero */}
      <section className="relative py-24 bg-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" alt="Background" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
        </div>
        <div className="container relative z-10 px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="mb-4 bg-primary/20 text-primary-foreground border-primary/20 hover:bg-primary/30 py-1 px-4">Study Abroad Experts</Badge>
            <h1 className="text-4xl md:text-6xl font-heading font-bold mb-6 tracking-tight">Your Gateway to Global Education</h1>
            <p className="text-lg md:text-xl opacity-90 mb-10 text-slate-300">
              Discover top-ranked universities worldwide. Get personalized guidance on courses, visas, and scholarships from India's most trusted education directory.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" className="h-14 px-8 text-lg font-semibold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">Find Universities</Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-semibold text-white border-white/30 hover:bg-white/10 backdrop-blur-sm">Visa Consultation</Button>
            </div>
          </div>
        </div>
      </section>

      {/* University Rankings Quick Look */}
      <section className="py-12 bg-white border-b overflow-hidden">
        <div className="container px-4 md:px-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Award className="h-6 w-6 text-primary" />
              <h2 className="text-xl font-bold">World University Rankings 2024</h2>
            </div>
            <Link to="/rankings" className="text-sm font-medium text-primary hover:underline">View Full Ranking</Link>
          </div>
          
          <div className="flex gap-6 overflow-x-auto pb-6 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
            {rankedInstitutions.slice(0, 6).map((uni) => (
              <div key={uni.id} className="flex-shrink-0 w-64 p-4 rounded-xl border bg-slate-50/50 hover:bg-white hover:shadow-md transition-all group">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-white p-1 border flex items-center justify-center">
                    <img src={uni.logo} alt={uni.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary">RANK #{uni.ranking}</p>
                    <p className="text-xs text-muted-foreground">{uni.location.country}</p>
                  </div>
                </div>
                <h3 className="font-bold text-sm line-clamp-2 mb-2 group-hover:text-primary transition-colors">{uni.name}</h3>
                <Link to={`/institution/${uni.id}`} className="text-xs font-semibold text-muted-foreground hover:text-primary flex items-center gap-1">
                  University Profile <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Countries & Search */}
      <section className="py-20">
        <div className="container px-4 md:px-6">
          <div className="max-w-4xl mx-auto mb-16 text-center">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">Explore by Country</h2>
            <div className="relative mt-8">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Search by university name or course (e.g. Computer Science)..." 
                className="pl-12 h-14 text-lg rounded-2xl shadow-xl border-slate-200"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-12">
            <Button 
              variant={selectedCountry === null ? "default" : "outline"}
              onClick={() => setSelectedCountry(null)}
              className="rounded-full px-6 h-11 text-base font-medium"
            >
              All Destinations
            </Button>
            {COUNTRIES.map(c => (
              <Button 
                key={c.name}
                variant={selectedCountry === c.name ? "default" : "outline"}
                onClick={() => setSelectedCountry(c.name)}
                className="rounded-full px-6 h-11 text-base font-medium"
              >
                {c.name}
              </Button>
            ))}
          </div>

          {selectedCountry && VISA_INFO[selectedCountry] && (
            <div className="mb-12 p-6 rounded-2xl bg-primary/5 border border-primary/10 flex flex-col md:flex-row gap-8 items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <h3 className="font-bold text-lg">Visa Requirements for {selectedCountry}</h3>
                </div>
                <p className="text-muted-foreground mb-4">Indian students require a {VISA_INFO[selectedCountry].requirement} to study in {selectedCountry}.</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded-lg border">
                    <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1">Processing Time</p>
                    <p className="font-semibold text-sm">{VISA_INFO[selectedCountry].processing}</p>
                  </div>
                  <div className="bg-white p-3 rounded-lg border">
                    <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-1">Estimated Cost</p>
                    <p className="font-semibold text-sm">{VISA_INFO[selectedCountry].cost}</p>
                  </div>
                </div>
              </div>
              <div className="w-full md:w-auto">
                <Button variant="outline" className="w-full md:w-auto border-primary text-primary hover:bg-primary hover:text-white">
                  Get Detailed Visa Guide
                </Button>
              </div>
            </div>
          )}
          
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground animate-pulse">Scanning worldwide universities...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredInstitutions.map((uni) => (
                  <Card key={uni.id} className="group overflow-hidden border-none shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 bg-white">
                    <div className="relative h-56 overflow-hidden">
                      <img 
                        src={uni.image} 
                        alt={uni.name} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      <div className="absolute top-4 right-4 flex flex-col gap-2">
                        {uni.ranking && (
                          <Badge className="bg-white/95 text-primary border-none font-bold shadow-lg">
                            <Award className="h-3 w-3 mr-1" />
                            #{uni.ranking} Global
                          </Badge>
                        )}
                        <Badge className="bg-primary text-white border-none font-medium shadow-lg">
                          {uni.type}
                        </Badge>
                      </div>
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-8 h-8 rounded bg-white p-1 border">
                            <img src={uni.logo} alt="logo" className="h-full w-full object-contain" />
                          </div>
                          <p className="text-white text-sm font-medium">{uni.name}</p>
                        </div>
                      </div>
                    </div>
                    <CardHeader className="pb-2 pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-xl group-hover:text-primary transition-colors line-clamp-1 mb-1">
                            <Link to={`/institution/${uni.id}`}>{uni.name}</Link>
                          </CardTitle>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 mr-1.5 text-primary/70" />
                            {uni.location.city}, {uni.location.country}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4 mb-6">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider mb-1">Annual Tuition</p>
                            <p className="font-bold text-primary text-sm">
                              {uni.fees.currency} {uni.fees.min.toLocaleString()} - {uni.fees.max.toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider mb-1">IELTS Requirement</p>
                            <p className="font-bold text-sm flex items-center gap-1.5">
                              <BookOpen className="h-3.5 w-3.5 text-primary/70" />
                              {uni.testRequirements?.ielts || '6.5+'} Bands
                            </p>
                          </div>
                        </div>
                        
                        {uni.visaInfo && (
                          <div className="flex items-center gap-2 text-xs py-2 px-3 bg-green-50 text-green-700 rounded-lg border border-green-100">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span className="font-medium line-clamp-1">{uni.visaInfo}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {uni.courses.slice(0, 3).map(course => (
                          <Badge key={course} variant="secondary" className="bg-slate-100 text-slate-600 border-none font-semibold text-[10px]">
                            {course}
                          </Badge>
                        ))}
                      </div>
                      
                      <div className="flex gap-2">
                        <Button asChild className="flex-1 shadow-md hover:shadow-lg transition-all">
                          <Link to={`/institution/${uni.id}`}>
                            View Profile
                          </Link>
                        </Button>
                        <Button variant="outline" size="icon" className="border-primary/20 text-primary hover:bg-primary/5" title="Save to Favorites">
                          <Star className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {!isLoading && filteredInstitutions.length === 0 && (
                <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto">
                  <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-6">
                    <Globe className="h-10 w-10 text-slate-300" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">No Universities Found</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">We couldn't find any institutions matching your search criteria. Try a different country or university name.</p>
                  <Button variant="link" className="mt-4 text-primary font-bold text-lg" onClick={() => { setSearchQuery(""); setSelectedCountry(null); }}>
                    Reset Filters
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Study Abroad Resources */}
      <section className="py-24 bg-white border-y">
        <div className="container px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Study Abroad Resources</h2>
            <p className="text-muted-foreground text-lg">Everything you need to plan your international education journey in one place.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {RESOURCES.map((res, i) => (
              <Card key={i} className="group hover:border-primary/50 transition-all duration-300 hover:shadow-xl border-slate-100">
                <CardHeader>
                  <div className={`w-14 h-14 rounded-2xl ${res.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-${res.color.split('-')[1]}/20`}>
                    <res.icon className="h-7 w-7 text-white" />
                  </div>
                  <CardTitle className="text-xl mb-2">{res.title}</CardTitle>
                  <p className="text-muted-foreground text-sm leading-relaxed">{res.desc}</p>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="p-0 h-auto font-bold text-primary group-hover:gap-3 transition-all" asChild>
                    <Link to={res.link}>
                      Explore Now <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ / Guidance Section */}
      <section className="py-24">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">Common Questions About Studying Abroad</h2>
              <div className="space-y-6 mt-10">
                {[
                  { q: "What is the average cost of studying abroad?", a: "The cost varies significantly by country. Germany offers near-free education (approx. €3000/year), while USA/UK can range from $20,000 to $60,000 per year." },
                  { q: "Are scholarships available for Indian students?", a: "Yes, there are many scholarships like Chevening (UK), Fulbright (USA), and various university-specific merit-based grants for Indian applicants." },
                  { q: "Do I need work experience for an MBA abroad?", a: "Most top-tier universities require 2-5 years of work experience for an MBA, but many programs in Europe and Australia offer 'Freshers MBA' options." },
                  { q: "Is IELTS/TOEFL mandatory for all countries?", a: "Most English-speaking countries require proof of proficiency. However, some universities waive this if your medium of instruction in India was English." }
                ].map((item, i) => (
                  <div key={i} className="p-5 rounded-2xl bg-white border border-slate-100 shadow-sm">
                    <p className="font-bold text-lg mb-2 flex gap-3"><HelpCircle className="h-6 w-6 text-primary flex-shrink-0" /> {item.q}</p>
                    <p className="text-muted-foreground pl-9">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl">
                <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" alt="Students studying" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-10 -left-10 bg-white p-8 rounded-2xl shadow-2xl max-w-xs border border-slate-100 hidden md:block animate-bounce-slow">
                <p className="text-primary font-bold text-4xl mb-1">98%</p>
                <p className="font-bold text-slate-800 mb-2">Visa Success Rate</p>
                <p className="text-muted-foreground text-sm">Our guided students have an exceptional visa success rate across all major countries.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Newsletter / CTA */}
      <section className="py-16">
        <div className="container px-4">
          <div className="bg-primary rounded-[2rem] p-8 md:p-16 text-center text-white relative overflow-hidden shadow-2xl shadow-primary/20">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-black/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-heading font-bold mb-6">Need Personalized Guidance?</h2>
              <p className="text-lg opacity-90 mb-10 text-white/80">Connect with our expert consultants who have helped thousands of students secure admissions in top foreign universities.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" variant="secondary" className="h-14 px-10 text-lg font-bold">Book Free Consultation</Button>
                <Button size="lg" variant="outline" className="h-14 px-10 text-lg font-bold text-white border-white/30 hover:bg-white/10">Join Webinar</Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
