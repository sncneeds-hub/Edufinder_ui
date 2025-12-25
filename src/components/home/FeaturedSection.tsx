import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { InstitutionCard } from "@/components/cards/InstitutionCard";
import { getInstitutions, Institution } from "@/lib/db";

export function FeaturedSection() {
  const [featured, setFeatured] = useState<Institution[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const data = await getInstitutions({ featured: true, limit: 4 });
        setFeatured(data);
      } catch (error) {
        console.error("Error loading featured institutions:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadFeatured();
  }, []);

  if (isLoading) {
    return (
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="container px-4 md:px-6">
          <div className="h-40 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </section>
    );
  }

  if (featured.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="container px-4 md:px-6">
          <div className="text-center py-12">
            <h2 className="text-2xl font-heading font-bold mb-3">Featured Institutions</h2>
            <p className="text-muted-foreground text-lg">No featured institutions available at the moment.</p>
            <Link to="/search" className="inline-flex items-center gap-2 text-primary font-medium mt-4 hover:underline">
              Browse all institutions <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24 bg-slate-50" aria-labelledby="featured-heading">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <h2 id="featured-heading" className="text-3xl font-heading font-bold text-foreground mb-3">Featured Institutions</h2>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Top-rated institutions handpicked for excellence in education and infrastructure.
            </p>
          </div>
          <Link to="/search?featured=true" className="hidden md:flex items-center gap-2 text-primary font-medium hover:underline">
            View all featured <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((institution, index) => (
            <div 
              key={institution.id} 
              className="animate-fade-in" 
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <InstitutionCard institution={institution} />
            </div>
          ))}
        </div>

        <Link to="/search?featured=true" className="flex md:hidden items-center justify-center gap-2 text-primary font-medium mt-8">
          View all featured <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
