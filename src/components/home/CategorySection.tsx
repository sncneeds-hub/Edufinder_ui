import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { School, Building2, GraduationCap, Briefcase, Globe, Laptop, ArrowRight } from "lucide-react";
import { getCategories, Category } from "@/lib/db";

const ICON_MAP: Record<string, any> = {
  School,
  Building2,
  GraduationCap,
  Briefcase,
  Globe,
  Laptop
};

export function CategorySection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Error loading categories:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadCategories();
  }, []);

  if (isLoading) {
    return (
      <section className="py-16 md:py-24 bg-white">
        <div className="container px-4 md:px-6">
          <div className="h-40 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-white">
        <div className="container px-4 md:px-6">
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No categories available at the moment.</p>
            <p className="text-sm text-muted-foreground mt-2">Please check back later.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24 bg-white" aria-labelledby="categories-heading">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <h2 id="categories-heading" className="text-3xl font-heading font-bold text-foreground mb-3">Explore Categories</h2>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Browse institutions by level of education and type to find exactly what you need.
            </p>
          </div>
          <Link to="/search" className="hidden md:flex items-center gap-2 text-primary font-medium hover:underline">
            View all categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => {
            const Icon = ICON_MAP[category.icon];
            return (
              <Link 
                key={category.id} 
                to={`/${category.id}`}
                className="group p-8 rounded-2xl border bg-white hover-lift shadow-sm hover:border-primary/20 transition-all duration-300"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm ${category.color}`}>
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="text-2xl font-heading font-bold mb-3 group-hover:text-primary transition-colors">
                  {category.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {category.description}
                </p>
              </Link>
            );
          })}
        </div>

        <Link to="/search" className="flex md:hidden items-center justify-center gap-2 text-primary font-medium mt-8">
          View all categories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
