import { Link } from "react-router-dom";
import { Star, MapPin, Award, CheckCircle2, ArrowRight, GitCompare, Heart, Wifi, Home } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LazyImage } from "@/components/ui/lazy-image";
import { Institution } from "@/lib/db";
import { useComparison } from "@/hooks/use-comparison";
import { useFavorites } from "@/hooks/use-favorites";
import { analyticsTracker } from "@/lib/analytics-tracker";
import { cn } from "@/lib/utils";

interface InstitutionCardProps {
  institution: Institution;
}

export function InstitutionCard({ institution }: InstitutionCardProps) {
  const { addToComparison, removeFromComparison, isInComparison } = useComparison();
  const { toggleFavorite, isFavorite } = useFavorites();
  
  const inComparison = isInComparison(institution.id);
  const favorite = isFavorite(institution.id);

  return (
    <Card className="group overflow-hidden border bg-white shadow-sm hover:shadow-2xl transition-all duration-500 h-full flex flex-col rounded-2xl">
      <div className="relative aspect-[16/10] overflow-hidden">
        <LazyImage 
          src={institution.image} 
          alt={`${institution.name} - ${institution.type} in ${institution.location.city}`}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-500" />
        
        <div className="absolute top-4 left-4 flex gap-2">
          {institution.isFeatured && (
            <Badge className="bg-accent text-accent-foreground border-none font-bold shadow-lg">Featured</Badge>
          )}
          <Badge variant="secondary" className="glass text-slate-900 border-none font-semibold">
            {institution.category}
          </Badge>
        </div>

        <div className="absolute top-4 right-4 flex flex-col gap-2 translate-x-16 group-hover:translate-x-0 transition-transform duration-500">
          <Button 
            size="icon" 
            variant="secondary" 
            className={cn("h-10 w-10 rounded-full glass shadow-xl", favorite && "text-rose-500")}
            onClick={(e) => {
              e.preventDefault();
              toggleFavorite(institution as any);
            }}
          >
            <Heart className={cn("h-5 w-5", favorite && "fill-current")} />
          </Button>
          <Button 
            size="icon" 
            variant="secondary" 
            className={cn("h-10 w-10 rounded-full glass shadow-xl", inComparison && "text-primary")}
            onClick={(e) => {
              e.preventDefault();
              if (inComparison) {
                removeFromComparison(institution.id);
              } else {
                addToComparison(institution as any);
              }
            }}
          >
            <GitCompare className="h-5 w-5" />
          </Button>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center glass px-3 py-1.5 rounded-full text-xs font-bold shadow-lg text-slate-900">
            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 mr-1.5" />
            {institution.rating}
            <span className="text-[10px] opacity-60 ml-1 font-medium">({institution.reviewCount})</span>
          </div>
          {institution.category === "Foreign" && institution.ranking && (
            <Badge className="bg-primary text-white border-none text-[10px] py-1 shadow-lg">#{institution.ranking} Global</Badge>
          )}
        </div>
      </div>

      <CardHeader className="p-5 pb-3">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 shrink-0 p-1.5 rounded-xl border bg-white shadow-sm overflow-hidden">
            <LazyImage 
              src={institution.logo} 
              alt={`${institution.name} logo`}
              className="w-full h-full object-contain" 
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider font-bold text-primary mb-0.5">
              {institution.type}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="line-clamp-1">{institution.location.city}, {institution.location.state}</span>
            </div>
          </div>
        </div>
        <h3 className="font-heading font-bold text-xl leading-tight group-hover:text-primary transition-colors line-clamp-1">
          {institution.name}
        </h3>
      </CardHeader>

      <CardContent className="px-5 pt-0 flex-1">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
          {institution.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {institution.mode && (
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500 bg-slate-100 px-2 py-1 rounded">
              <Wifi className="h-3 w-3" /> {institution.mode}
            </div>
          )}
          {institution.hasHostel && (
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-secondary bg-secondary/10 px-2 py-1 rounded">
              <Home className="h-3 w-3" /> Hostel
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {institution.courses.slice(0, 2).map((course) => (
            <Badge key={course} variant="outline" className="text-[10px] font-medium bg-slate-50 border-slate-200">
              {course}
            </Badge>
          ))}
          {institution.courses.length > 2 && (
            <Badge variant="outline" className="text-[10px] font-medium bg-slate-50 border-slate-200">
              +{institution.courses.length - 2} More
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="px-5 py-4 border-t bg-slate-50/30 flex justify-between items-center rounded-b-2xl">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-tight">Fees approx.</span>
          <span className="font-bold text-lg text-primary leading-none mt-1">
            {institution.fees.currency === "INR" ? "₹" : "$"}
            {institution.fees.min >= 1000 ? `${(institution.fees.min / 1000).toFixed(0)}k` : institution.fees.min} - {institution.fees.max >= 1000 ? `${(institution.fees.max / 1000).toFixed(0)}k` : institution.fees.max}
            <span className="text-[10px] font-medium text-muted-foreground lowercase">/{institution.fees.period}</span>
          </span>
        </div>
        <Button size="sm" asChild className="rounded-xl font-bold shadow-sm hover:shadow-lg transition-all group/btn">
          <Link 
            to={`/institution/${institution.id}`} 
            className="flex items-center gap-1.5"
            onClick={() => analyticsTracker.logEvent(institution.id, 'click', 'search-card')}
          >
            Details <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}