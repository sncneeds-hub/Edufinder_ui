import { useState } from "react";
import { Review, addReview } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Star, Loader2, Send, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface AdvancedReviewFormProps {
  institutionId: string;
  institutionName: string;
  onSuccess: () => void;
}

const CATEGORIES = [
  { id: 'academics', label: 'Academic Quality' },
  { id: 'infrastructure', label: 'Infrastructure & Campus' },
  { id: 'placements', label: 'Placements & Career' },
  { id: 'faculty', label: 'Faculty & Support' },
  { id: 'campusLife', label: 'Campus Life & Culture' },
  { id: 'valueForMoney', label: 'Value for Money' }
];

export function AdvancedReviewForm({ institutionId, institutionName, onSuccess }: AdvancedReviewFormProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [ratings, setRatings] = useState<Record<string, number>>({
    academics: 5,
    infrastructure: 5,
    placements: 5,
    faculty: 5,
    campusLife: 5,
    valueForMoney: 5
  });
  
  const [overallRating, setOverallRating] = useState(5);
  const [comment, setComment] = useState("");
  const [pros, setPros] = useState("");
  const [cons, setCons] = useState("");

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Please login to submit a review");
      return;
    }

    if (!comment.trim()) {
      toast.error("Please provide a review comment");
      return;
    }

    setIsSubmitting(true);
    try {
      await addReview({
        institutionId,
        userId: user.id,
        userName: user.displayName || user.name || user.email.split("@")[0],
        rating: overallRating,
        ratings: ratings as any,
        comment,
        pros,
        cons,
        status: 'pending',
        isVerifiedStudent: false // Could be set by admin later
      });
      
      toast.success("Review submitted! It will be visible after moderation.");
      onSuccess();
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 1) {
    return (
      <div className="space-y-6 py-4">
        <div className="space-y-4">
          <Label className="text-lg font-bold">How would you rate your experience at {institutionName}?</Label>
          <div className="flex justify-center gap-2 p-4 bg-slate-50 rounded-xl border">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setOverallRating(s)}
                className="hover:scale-110 transition-transform focus:outline-none"
              >
                <Star
                  className={`h-10 w-10 ${s <= overallRating ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CATEGORIES.map((cat) => (
            <div key={cat.id} className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-bold text-slate-700">{cat.label}</Label>
                <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded">{ratings[cat.id]} / 5</span>
              </div>
              <Slider
                value={[ratings[cat.id]]}
                min={1}
                max={5}
                step={1}
                onValueChange={(val) => setRatings(prev => ({ ...prev, [cat.id]: val[0] }))}
              />
            </div>
          ))}
        </div>

        <Button onClick={() => setStep(2)} className="w-full font-bold h-12">
          Next: Review Details
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="comment" className="font-bold">General Feedback (Minimum 20 characters)</Label>
          <Textarea
            id="comment"
            placeholder="Tell us about your overall experience..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="min-h-[120px] rounded-xl border-slate-200 focus:border-primary transition-all"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="pros" className="font-bold text-green-600">Pros</Label>
            <Textarea
              id="pros"
              placeholder="What did you like the most?"
              value={pros}
              onChange={(e) => setPros(e.target.value)}
              className="min-h-[80px] rounded-xl border-green-100 focus:border-green-500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cons" className="font-bold text-red-600">Cons</Label>
            <Textarea
              id="cons"
              placeholder="What could be improved?"
              value={cons}
              onChange={(e) => setCons(e.target.value)}
              className="min-h-[80px] rounded-xl border-red-100 focus:border-red-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-3 text-amber-900 text-xs font-medium">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        Your review will be checked for quality before being published. Honest, constructive feedback helps other students make better decisions.
      </div>

      <div className="flex gap-4">
        <Button variant="outline" onClick={() => setStep(1)} className="flex-1 font-bold h-12" disabled={isSubmitting}>
          Back
        </Button>
        <Button onClick={handleSubmit} className="flex-[2] font-bold h-12" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
          Submit Review
        </Button>
      </div>
    </div>
  );
}
