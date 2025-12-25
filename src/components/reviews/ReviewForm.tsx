import { useState } from "react";
import { Star, Send, Loader2, Info, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { addReview } from "@/lib/db";
import { useAuth } from "@/contexts/AuthContext";
import { logError, ERROR_MESSAGES } from "@/lib/error-handler";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ReviewFormProps {
  institutionId: string;
  onSuccess?: () => void;
}

const CATEGORIES = [
  { id: 'ratingAcademics', label: 'Academics' },
  { id: 'ratingInfrastructure', label: 'Infrastructure' },
  { id: 'ratingPlacements', label: 'Placements' },
  { id: 'ratingCampusLife', label: 'Campus Life' },
  { id: 'ratingFees', label: 'Fees & Value' },
];

export function ReviewForm({ institutionId, onSuccess }: ReviewFormProps) {
  const { user } = useAuth();
  const [overallRating, setOverallRating] = useState(0);
  const [categoryRatings, setCategoryRatings] = useState<Record<string, number>>({
    ratingAcademics: 0,
    ratingInfrastructure: 0,
    ratingPlacements: 0,
    ratingCampusLife: 0,
    ratingFees: 0,
  });
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleCategoryRating = (catId: string, rating: number) => {
    setCategoryRatings(prev => {
      const updated = { ...prev, [catId]: rating };
      // Update overall as average of category ratings if overall hasn't been set manually
      const values = Object.values(updated).filter(v => v > 0);
      if (values.length > 0) {
        const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
        setOverallRating(avg);
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    
    // Validation
    if (!user) {
      toast.error("Please login to submit a review");
      return;
    }
    if (overallRating === 0) {
      setFormError("Please provide at least an overall rating");
      toast.error("Please provide at least an overall rating");
      return;
    }
    if (!comment.trim() || comment.length < 10) {
      setFormError("Please provide a comment (minimum 10 characters)");
      toast.error("Please provide a comment (minimum 10 characters)");
      return;
    }

    setIsSubmitting(true);
    try {
      await addReview({
        institutionId,
        userId: user.id,
        userName: user.displayName || user.name || user.email.split("@")[0],
        userAvatar: user.avatar,
        rating: overallRating,
        ...categoryRatings,
        comment,
        status: 'pending',
      });
      
      setComment("");
      setOverallRating(0);
      setCategoryRatings({
        ratingAcademics: 0,
        ratingInfrastructure: 0,
        ratingPlacements: 0,
        ratingCampusLife: 0,
        ratingFees: 0,
      });
      
      toast.success("Review submitted! It will appear after moderation.");
      if (onSuccess) onSuccess();
    } catch (error) {
      logError(error, 'ReviewForm - Submit Review');
      const errorMsg = error instanceof Error ? error.message : ERROR_MESSAGES.REVIEW_SUBMISSION_FAILED;
      setFormError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {formError && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{formError}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div className="flex flex-col items-center justify-center py-4 bg-primary/5 rounded-xl border border-dashed border-primary/20">
          <Label className="text-base font-bold mb-2">Overall Experience</Label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setOverallRating(star)}
                className="transform transition-transform hover:scale-110 active:scale-95"
              >
                <Star
                  className={`h-10 w-10 ${
                    star <= overallRating
                      ? "fill-amber-400 text-amber-400"
                      : "text-muted-foreground/30"
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {overallRating === 5 ? 'Excellent' : 
             overallRating === 4 ? 'Good' : 
             overallRating === 3 ? 'Average' : 
             overallRating === 2 ? 'Below Average' : 
             overallRating === 1 ? 'Poor' : 'Select a rating'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CATEGORIES.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between p-3 border rounded-lg bg-card shadow-sm">
              <Label className="text-sm font-medium">{cat.label}</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleCategoryRating(cat.id, star)}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= (categoryRatings[cat.id] || 0)
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/20"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="comment" className="font-bold">Share your experience</Label>
            <span className="text-xs text-muted-foreground">{comment.length}/1000</span>
          </div>
          <Textarea
            id="comment"
            placeholder="What was your time at this institution like? Tell us about the environment, teachers, and facilities..."
            value={comment}
            onChange={(e) => setComment(e.target.value.slice(0, 1000))}
            className="min-h-[150px] resize-none"
          />
          <div className="flex items-start gap-2 text-[10px] text-muted-foreground bg-slate-50 p-2 rounded">
            <Info className="h-3 w-3 shrink-0 mt-0.5" />
            <p>Your review will be moderated before being published. Please avoid using profanity or sharing sensitive personal information.</p>
          </div>
        </div>
      </div>

      <Button 
        type="submit" 
        size="lg"
        className="w-full font-bold shadow-elegant" 
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <Loader2 className="h-5 w-5 animate-spin mr-2" />
        ) : (
          <Send className="h-5 w-5 mr-2" />
        )}
        Submit Anonymous Review
      </Button>
    </form>
  );
}
