import { Search as SearchIcon, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export function HeroSection() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append("q", searchQuery);
    if (location) params.append("city", location);
    if (category && category !== "all") params.append("category", category);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden" role="banner" aria-label="Hero section">
      {/* Background with Image and Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop" 
          alt="Education background" 
          className="w-full h-full object-cover animate-slow-pan"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900/90" />
        <div className="absolute inset-0 bg-aurora opacity-50" />
        
        {/* Animated Orbs for Depth */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-secondary/10 rounded-full blur-[100px] animate-pulse [animation-delay:2s]" />
      </div>

      <div className="container relative z-10 px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center md:text-left md:mx-0">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full py-2 px-5 mb-8 animate-fade-in shadow-xl group hover:bg-white/15 transition-all">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-secondary"></span>
            </span>
            <span className="text-sm font-bold text-white tracking-wide">
              Over 15,000+ Premium Institutions Listed
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-8xl font-heading font-extrabold tracking-tight text-white mb-8 animate-fade-in [animation-delay:200ms] leading-[1.1]">
            Unlock Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-foreground to-secondary animate-gradient leading-normal">Academic Journey</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-200/90 max-w-2xl mb-12 animate-fade-in [animation-delay:400ms] leading-relaxed font-medium">
            Discover, compare, and apply to top institutions across India and the globe. 
            Your curated path to excellence starts here.
          </p>

          {/* Search Bar - Sophisticated Layout */}
          <div className="w-full max-w-5xl glass p-3 md:p-4 rounded-[2rem] shadow-2xl animate-fade-in [animation-delay:600ms] group hover:border-white/30 transition-all">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3" role="search" aria-label="Search for institutions">
              <div className="flex-[2] relative group/input">
                <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within/input:text-primary transition-colors" />
                <Input 
                  placeholder="What are you looking for?" 
                  className="pl-14 h-16 text-lg border-white/5 bg-white/5 text-white placeholder:text-slate-400 focus-visible:ring-primary/50 focus-visible:bg-white focus-visible:text-slate-900 transition-all rounded-2xl"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex-1 relative group/input">
                <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within/input:text-primary transition-colors" />
                <Input 
                  placeholder="Location" 
                  className="pl-14 h-16 text-lg border-white/5 bg-white/5 text-white placeholder:text-slate-400 focus-visible:ring-primary/50 focus-visible:bg-white focus-visible:text-slate-900 transition-all rounded-2xl"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="w-full md:w-56">
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-16 border-white/5 bg-white/5 text-white rounded-2xl focus:ring-primary/50 text-lg px-6">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-white/10 backdrop-blur-xl">
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="schools">Schools</SelectItem>
                    <SelectItem value="colleges">Colleges</SelectItem>
                    <SelectItem value="universities">Universities</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="foreign">Study Abroad</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button size="lg" type="submit" className="h-16 px-12 text-xl font-bold bg-primary hover:bg-primary/90 text-white rounded-2xl shadow-elegant hover:scale-[1.02] active:scale-[0.98] transition-all duration-300">
                Search Now
              </Button>
            </form>
          </div>

          {/* Statistics / Trust Section */}
          <div className="mt-12 flex flex-wrap items-center gap-x-12 gap-y-6 text-white/80 animate-fade-in [animation-delay:800ms]">
            <div className="flex flex-col">
              <span className="text-3xl font-bold text-white">50k+</span>
              <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Students Helped</span>
            </div>
            <div className="w-px h-10 bg-white/10 hidden sm:block" />
            <div className="flex flex-col">
              <span className="text-3xl font-bold text-white">15k+</span>
              <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Institutions</span>
            </div>
            <div className="w-px h-10 bg-white/10 hidden sm:block" />
            <div className="flex flex-col">
              <span className="text-3xl font-bold text-white">200+</span>
              <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Cities Covered</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="mt-12 flex flex-wrap items-center gap-4 text-slate-300 text-sm animate-fade-in [animation-delay:900ms]">
            <span className="font-semibold text-white/60">Popular Searches:</span>
            {['CBSE Schools', 'Engineering', 'MBA', 'Study in USA', 'MBBS'].map((link) => (
              <button 
                key={link}
                type="button"
                onClick={() => {
                  setSearchQuery(link);
                  const params = new URLSearchParams();
                  params.append("q", link);
                  navigate(`/search?${params.toString()}`);
                }}
                className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-4 py-1.5 transition-all hover:text-white"
              >
                {link}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
