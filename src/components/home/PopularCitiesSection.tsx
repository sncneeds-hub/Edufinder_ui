import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getPopularCities, PopularCity } from "@/lib/db";

export function PopularCitiesSection() {
  const [cities, setCities] = useState<PopularCity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCities() {
      try {
        const data = await getPopularCities();
        setCities(data);
      } catch (error) {
        console.error("Error loading popular cities:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadCities();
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

  if (cities.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-white">
        <div className="container px-4 md:px-6">
          <div className="text-center py-12">
            <h2 className="text-3xl font-heading font-bold mb-4">Popular Education Hubs</h2>
            <p className="text-muted-foreground text-lg">No popular cities data available at the moment.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24 bg-white" aria-labelledby="popular-cities-heading">
      <div className="container px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 id="popular-cities-heading" className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-4">
            Popular Education Hubs
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explore institutions in India's leading cities known for academic excellence and career opportunities.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {cities.map((city) => (
            <Link 
              key={city.id} 
              to={`/schools/${city.name.toLowerCase()}`}
              className="group relative h-52 rounded-2xl overflow-hidden cursor-pointer shadow-sm hover-lift"
            >
              <img 
                src={city.image} 
                alt={`Educational institutions in ${city.name}, ${city.state}`}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent group-hover:from-slate-900/90 transition-all" />
              <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 text-white text-center px-2">
                <span className="font-bold text-xl mb-1">{city.name}</span>
                <span className="text-xs opacity-80 font-medium tracking-wider uppercase">{city.state}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
