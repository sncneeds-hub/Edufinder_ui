import { Star, TrendingUp, Users, MessageSquare } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Review } from "@/lib/db";

interface ReviewStatsProps {
  reviews: Review[];
}

export function ReviewStats({ reviews }: ReviewStatsProps) {
  if (reviews.length === 0) return null;

  const totalReviews = reviews.length;
  const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews;
  
  const distribution = [0, 0, 0, 0, 0]; // 5, 4, 3, 2, 1
  reviews.forEach(r => {
    const star = Math.max(1, Math.min(5, Math.floor(r.rating)));
    distribution[5 - star]++;
  });

  const categories = [
    { label: 'Academics', key: 'ratingAcademics' },
    { label: 'Infrastructure', key: 'ratingInfrastructure' },
    { label: 'Placements', key: 'ratingPlacements' },
    { label: 'Campus Life', key: 'ratingCampusLife' },
    { label: 'Fees & Value', key: 'ratingFees' },
  ];

  const categoryAverages = categories.map(cat => {
    const reviewsWithCat = reviews.filter(r => (r as any)[cat.key] > 0);
    const avg = reviewsWithCat.length > 0 
      ? reviewsWithCat.reduce((acc, r) => acc + (r as any)[cat.key], 0) / reviewsWithCat.length
      : 0;
    return { label: cat.label, avg };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 border rounded-2xl bg-white shadow-sm mb-8">
      {/* Overall Score */}
      <div className="flex flex-col items-center justify-center text-center space-y-2 border-r md:pr-8">
        <div className="text-5xl font-black text-foreground">{avgRating.toFixed(1)}</div>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-5 w-5 ${
                star <= Math.round(avgRating)
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-200"
              }`}
            />
          ))}
        </div>
        <div className="text-sm font-medium text-muted-foreground">Based on {totalReviews} reviews</div>
      </div>

      {/* Distribution */}
      <div className="space-y-2 border-r md:px-8">
        {[5, 4, 3, 2, 1].map((star, i) => (
          <div key={star} className="flex items-center gap-3 text-sm">
            <div className="w-4 font-bold">{star}</div>
            <Progress value={(distribution[i] / totalReviews) * 100} className="h-2 flex-1" />
            <div className="w-8 text-right text-muted-foreground">
              {Math.round((distribution[i] / totalReviews) * 100)}%
            </div>
          </div>
        ))}
      </div>

      {/* Category Averages */}
      <div className="space-y-3 md:pl-8">
        <h4 className="text-sm font-bold flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Rating by Category
        </h4>
        <div className="space-y-2">
          {categoryAverages.map((cat) => (
            <div key={cat.label} className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">{cat.label}</span>
              <div className="flex items-center gap-1.5">
                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary" 
                    style={{ width: `${(cat.avg / 5) * 100}%` }}
                  />
                </div>
                <span className="font-bold w-6 text-right">{cat.avg > 0 ? cat.avg.toFixed(1) : '-'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
