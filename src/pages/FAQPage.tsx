import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MessageSquare, Search as SearchIcon, ThumbsUp, ThumbsDown, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { SEO } from "@/components/SEO";
import { faqAPI } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface FAQ {
  id: string;
  category: string;
  question: string;
  answer: string;
  helpfulCount: number;
  notHelpfulCount: number;
}

export function FAQPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = async () => {
    setIsLoading(true);
    try {
      const response = await faqAPI.getAll();
      if (response.success && response.data) {
        const mappedFaqs = response.data.map((item: any) => ({
          id: item._id || item.id,
          category: item.category,
          question: item.question,
          answer: item.answer,
          helpfulCount: Number(item.helpfulCount || item.helpful_count || 0),
          notHelpfulCount: Number(item.notHelpfulCount || item.not_helpful_count || 0)
        }));
        setFaqs(mappedFaqs);
      } else {
        setFaqs([]);
      }
    } catch (error) {
      console.error("Failed to fetch FAQs:", error);
      toast.error("Failed to load FAQs");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = async (id: string, type: 'helpful' | 'not_helpful') => {
    if (votedIds.has(id)) {
      toast.info("You have already voted on this FAQ");
      return;
    }

    try {
      const response = await faqAPI.vote(id, type);
      
      if (response.success) {
        setFaqs(prev => prev.map(f => {
          if (f.id === id) {
            return {
              ...f,
              helpfulCount: type === 'helpful' ? f.helpfulCount + 1 : f.helpfulCount,
              notHelpfulCount: type === 'not_helpful' ? f.notHelpfulCount + 1 : f.notHelpfulCount
            };
          }
          return f;
        }));
        
        setVotedIds(prev => new Set(prev).add(id));
        toast.success("Thank you for your feedback!");
      }
    } catch (error) {
      console.error("Failed to update vote:", error);
    }
  };

  const categories = ["All", ...Array.from(new Set(faqs.map(f => f.category)))];

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "All" || faq.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Group by category for display
  const groupedFaqs = filteredFaqs.reduce((acc, faq) => {
    if (!acc[faq.category]) acc[faq.category] = [];
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<string, FAQ[]>);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <>
      <SEO 
        title="FAQ - EduFinder India"
        description="Find answers to common questions about educational institutions, admissions, studying abroad, and EduFinder India services."
        schemaType="FAQPage"
        structuredData={faqSchema}
      />
      <div className="font-body pb-20 bg-slate-50 min-h-screen">
        <section className="bg-primary py-24 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="container relative z-10 px-4 md:px-6">
            <h1 className="text-4xl md:text-6xl font-heading font-extrabold mb-8 text-white">How can we help?</h1>
            <div className="max-w-2xl mx-auto relative group">
              <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-primary group-focus-within:scale-110 transition-transform" />
              <Input 
                placeholder="Search for answers (e.g. admission, fees, visa)..." 
                className="h-16 pl-14 pr-6 text-slate-900 text-lg rounded-2xl border-none shadow-2xl focus-visible:ring-offset-2 focus-visible:ring-white/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {categories.map(cat => (
                <Button
                  key={cat}
                  variant={activeCategory === cat ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-6 ${activeCategory === cat ? 'bg-white text-primary hover:bg-white' : 'text-white/80 hover:text-white hover:bg-white/10'}`}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-16 container px-4 md:px-6 max-w-4xl">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin mb-4 text-primary" />
              <p className="font-medium">Loading answers...</p>
            </div>
          ) : Object.keys(groupedFaqs).length > 0 ? (
            <div className="space-y-16">
              {Object.entries(groupedFaqs).map(([category, items], idx) => (
                <div key={idx} className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${idx * 100}ms` }}>
                  <div className="flex items-center gap-4 mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">{category}</h2>
                    <div className="h-px flex-1 bg-slate-200"></div>
                    <Badge variant="outline" className="bg-white">{items.length} Questions</Badge>
                  </div>
                  
                  <Accordion type="single" collapsible className="w-full space-y-4">
                    {items.map((faq, fIdx) => (
                      <AccordionItem key={faq.id} value={faq.id} className="border border-slate-200 rounded-2xl px-6 bg-white shadow-sm hover:shadow-md transition-all group overflow-hidden">
                        <AccordionTrigger className="text-left font-bold text-lg hover:no-underline hover:text-primary py-6 data-[state=open]:text-primary">
                          {faq.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-slate-600 text-base leading-relaxed pb-8">
                          <div className="prose prose-slate max-w-none">
                            {faq.answer}
                          </div>
                          
                          <div className="mt-8 pt-6 border-t flex flex-wrap items-center justify-between gap-4">
                            <span className="text-sm font-medium text-slate-400">Was this helpful?</span>
                            <div className="flex items-center gap-3">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className={`rounded-full gap-2 transition-all ${votedIds.has(faq.id) ? 'opacity-50' : 'hover:bg-green-50 hover:text-green-600 hover:border-green-200'}`}
                                onClick={() => handleVote(faq.id, 'helpful')}
                                disabled={votedIds.has(faq.id)}
                              >
                                <ThumbsUp className="h-4 w-4" /> {faq.helpfulCount}
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className={`rounded-full gap-2 transition-all ${votedIds.has(faq.id) ? 'opacity-50' : 'hover:bg-red-50 hover:text-red-600 hover:border-red-200'}`}
                                onClick={() => handleVote(faq.id, 'not_helpful')}
                                disabled={votedIds.has(faq.id)}
                              >
                                <ThumbsDown className="h-4 w-4" /> {faq.notHelpfulCount}
                              </Button>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
              <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <MessageSquare className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No answers found</h3>
              <p className="text-slate-500 mb-8 max-w-md mx-auto">We couldn't find any FAQs matching your search. Try different keywords or browse categories.</p>
              <Button onClick={() => { setSearchTerm(""); setActiveCategory("All"); }} variant="outline" className="rounded-full">
                Clear all filters
              </Button>
            </div>
          )}
        </section>

        {/* Contact CTA */}
        <section className="mt-24 py-20 bg-slate-900 text-white">
          <div className="container px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">Still have questions?</h2>
            <p className="text-slate-400 max-w-2xl mx-auto mb-10">If you couldn't find the answer you were looking for, our support team is happy to help you personally.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="rounded-full px-8 h-14 font-bold" asChild>
                <a href="/contact">Contact Support</a>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-8 h-14 font-bold bg-white/5 border-white/10 hover:bg-white/10" asChild>
                <a href="/support">Help Center</a>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
