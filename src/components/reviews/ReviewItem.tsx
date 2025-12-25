import { useState } from "react";
import { 
  Star, 
  ThumbsUp, 
  CheckCircle2, 
  MessageCircle, 
  MoreVertical,
  Flag,
  User,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Review, markReviewHelpful } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ReviewItemProps {
  review: Review;
  onUpdate?: () => void;
}

export function ReviewItem({ review, onUpdate }: ReviewItemProps) {
  const [isHelpful, setIsHelpful] = useState(false);
  const [helpfulCount, setHelpfulCount] = useState(review.helpfulVotes || 0);
  const [showRatings, setShowRatings] = useState(false);

  const handleHelpful = async () => {
    if (isHelpful) return;
    try {
      await markReviewHelpful(review.id);
      setIsHelpful(true);
      setHelpfulCount(prev => prev + 1);
      toast.success("Thanks for your feedback!");
      if (onUpdate) onUpdate();
    } catch (error) {
      toast.error("Failed to update");
    }
  };

  const categories = [
    { label: 'Academics', key: 'ratingAcademics' },
    { label: 'Infrastructure', key: 'ratingInfrastructure' },
    { label: 'Placements', key: 'ratingPlacements' },
    { label: 'Campus Life', key: 'ratingCampusLife' },
    { label: 'Fees & Value', key: 'ratingFees' },
  ];

  const hasCategoryRatings = categories.some(cat => (review as any)[cat.key] > 0);

  return (
    <div className="p-6 border rounded-2xl bg-white shadow-sm space-y-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 overflow-hidden shrink-0 border">
            {review.userAvatar ? (
              <img src={review.userAvatar} alt={review.userName} className="w-full h-full object-cover" />
            ) : (
              <User className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground">{review.userName}</span>
              {review.isVerified && (
                <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-100 gap-1 py-0 px-2 h-5 text-[10px] font-bold uppercase tracking-wider">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 mt-1">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-3.5 w-3.5 ${
                      star <= review.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">
                {new Date(review.createdAt).toLocaleDateString(undefined, { 
                  year: 'numeric', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem className="text-red-600 gap-2">
              <Flag className="h-4 w-4" /> Report Review
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-3">
        <p className="text-foreground leading-relaxed italic text-lg font-medium">
          "{review.comment}"
        </p>

        {hasCategoryRatings && (
          <div className="pt-2">
            <button 
              onClick={() => setShowRatings(!showRatings)}
              className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"
            >
              {showRatings ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              {showRatings ? 'Hide Details' : 'View Detailed Ratings'}
            </button>
            
            {showRatings && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3 p-3 bg-slate-50 rounded-xl animate-in fade-in slide-in-from-top-2 duration-200">
                {categories.map(cat => {
                  const val = (review as any)[cat.key];
                  if (!val) return null;
                  return (
                    <div key={cat.key} className="space-y-1">
                      <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">{cat.label}</div>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-2.5 w-2.5 ${
                              star <= val
                                ? "fill-primary text-primary"
                                : "text-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pt-2 flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="sm" 
          className={cn(
            "h-8 gap-2 rounded-full px-3 text-xs font-bold transition-all",
            isHelpful ? "text-green-600 bg-green-50" : "text-muted-foreground hover:text-primary hover:bg-primary/5"
          )}
          onClick={handleHelpful}
        >
          <ThumbsUp className={cn("h-3.5 w-3.5", isHelpful && "fill-green-600")} />
          {isHelpful ? "Helpful" : "Helpful?"}
          {helpfulCount > 0 && <span className="ml-1 opacity-60">({helpfulCount})</span>}
        </Button>
      </div>

      {review.response && (
        <div className="mt-4 p-4 bg-primary/5 border border-primary/10 rounded-xl space-y-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-5">
            <MessageCircle className="h-12 w-12" />
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-primary text-white border-none text-[10px] h-5">Official Response</Badge>
            <span className="text-xs font-bold text-primary">Institution Admin</span>
          </div>
          <p className="text-sm text-foreground/80 leading-relaxed font-medium">
            {review.response}
          </p>
        </div>
      )}
    </div>
  );
}
