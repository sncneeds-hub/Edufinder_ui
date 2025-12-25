import { Review } from "@/lib/db";
import { Progress } from "@/components/ui/progress";
import { Star } from "lucide-react";

interface ReviewStatsProps {
  reviews: Review[];
  overallRating: number;
}

export function ReviewStats({ reviews, overallRating }: ReviewStatsProps) {
  const totalReviews = reviews.length;
  
  const ratingDistribution = [0, 0, 0, 0, 0];
  const categoryAverages = {
    academics: 0,
    infrastructure: 0,
    placements: 0,
    faculty: 0,
    campusLife: 0,
    valueForMoney: 0
  };

  reviews.forEach(review => {
    const r = Math.floor(review.rating);
    if (r >= 1 && r <= 5) ratingDistribution[r - 1]++;
    
    if (review.ratings) {
      categoryAverages.academics += review.ratings.academics;
      categoryAverages.infrastructure += review.ratings.infrastructure;
      categoryAverages.placements += review.ratings.placements;
      categoryAverages.faculty += review.ratings.faculty;
      categoryAverages.campusLife += review.ratings.campusLife;
      categoryAverages.valueForMoney += review.ratings.valueForMoney;
    }
  });

  if (totalReviews > 0) {
    Object.keys(categoryAverages).forEach(key => {
      (categoryAverages as any)[key] /= totalReviews;
    });
  }

  const distribution = ratingDistribution.reverse();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-50 p-6 rounded-2xl border mb-8">
      <div className="flex flex-col items-center justify-center border-r md:border-r pr-0 md:pr-8">
        <div className="text-6xl font-bold text-primary mb-2">{overallRating.toFixed(1)}</div>
        <div className="flex gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} className={`h-5 w-5 ${s <= overallRating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} />
          ))}
        </div>
        <div className="text-muted-foreground font-medium">Based on {totalReviews} reviews</div>
      </div>
      
      <div className="space-y-4">
        {distribution.map((count, i) => {
          const stars = 5 - i;
          const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
          return (
            <div key={stars} className="flex items-center gap-4">
              <div className="text-sm font-bold w-12">{stars} Stars</div>
              <Progress value={percentage} className="h-2 flex-1" />
              <div className="text-sm text-muted-foreground w-10 text-right">{percentage.toFixed(0)}%</div>
            </div>
          );
        })}
      </div>

      <div className="col-span-1 md:col-span-2 pt-6 border-t mt-2">
        <h4 className="font-bold mb-4 flex items-center gap-2">
          <Star className="h-4 w-4 text-primary" />
          Category Ratings
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {Object.entries(categoryAverages).map(([label, value]) => (
            <div key={label} className="space-y-1">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <span>{label.replace(/([A-Z])/g, ' $1').trim()}</span>
                <span className="text-primary">{value.toFixed(1)}</span>
              </div>
              <Progress value={value * 20} className="h-1.5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
