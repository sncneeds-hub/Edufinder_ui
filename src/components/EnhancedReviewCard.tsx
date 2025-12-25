import { useState } from "react";
import { Review, voteReview } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Star, ThumbsUp, ThumbsDown, CheckCircle2, MessageSquare, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface EnhancedReviewCardProps {
  review: Review;
}

export function EnhancedReviewCard({ review }: EnhancedReviewCardProps) {
  const [votes, setVotes] = useState({ helpful: review.helpfulVotes, unhelpful: review.unhelpfulVotes });
  const [hasVoted, setHasVoted] = useState(false);

  const handleVote = async (type: 'helpful' | 'unhelpful') => {
    if (hasVoted) return;
    
    setHasVoted(true);
    if (type === 'helpful') setVotes(v => ({ ...v, helpful: v.helpful + 1 }));
    else setVotes(v => ({ ...v, unhelpful: v.unhelpful + 1 }));

    try {
      await voteReview(review.id, type);
    } catch (error) {
      console.error("Error voting:", error);
    }
  };

  return (
    <Card className="overflow-hidden border-slate-200 hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex flex-row md:flex-col items-start gap-4 shrink-0">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
              {review.userName.charAt(0).toUpperCase()}
            </div>
            <div className="md:text-center w-full">
              <div className="font-bold flex items-center gap-1">
                {review.userName}
                {review.isVerifiedStudent && (
                  <ShieldCheck className="h-4 w-4 text-blue-500" title="Verified Student" />
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap justify-between items-start gap-2">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-200"}`}
                  />
                ))}
              </div>
              
              {review.ratings && (
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-[10px] font-bold">Academics: {review.ratings.academics}</Badge>
                  <Badge variant="outline" className="text-[10px] font-bold">Placement: {review.ratings.placements}</Badge>
                  <Badge variant="outline" className="text-[10px] font-bold">Infa: {review.ratings.infrastructure}</Badge>
                </div>
              )}
            </div>

            <div className="text-slate-700 leading-relaxed italic">
              "{review.comment}"
            </div>

            {(review.pros || review.cons) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-slate-50 p-3 rounded-lg">
                {review.pros && (
                  <div>
                    <span className="font-bold text-green-600 block mb-1">Pros:</span>
                    <p className="text-slate-600">{review.pros}</p>
                  </div>
                )}
                {review.cons && (
                  <div>
                    <span className="font-bold text-red-600 block mb-1">Cons:</span>
                    <p className="text-slate-600">{review.cons}</p>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-4 pt-2 border-t text-sm">
              <span className="text-muted-foreground font-medium">Was this helpful?</span>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`h-8 gap-1.5 font-bold ${hasVoted ? 'opacity-50 cursor-not-allowed' : 'hover:text-green-600'}`}
                  onClick={() => handleVote('helpful')}
                  disabled={hasVoted}
                >
                  <ThumbsUp className="h-4 w-4" /> {votes.helpful}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`h-8 gap-1.5 font-bold ${hasVoted ? 'opacity-50 cursor-not-allowed' : 'hover:text-red-600'}`}
                  onClick={() => handleVote('unhelpful')}
                  disabled={hasVoted}
                >
                  <ThumbsDown className="h-4 w-4" /> {votes.unhelpful}
                </Button>
              </div>
            </div>

            {review.institutionResponse && (
              <div className="mt-4 p-4 bg-primary/5 rounded-xl border border-primary/10 space-y-2">
                <div className="flex items-center gap-2 font-bold text-primary text-sm">
                  <MessageSquare className="h-4 w-4" />
                  Response from {review.institutionResponse.respondedBy}
                </div>
                <p className="text-sm text-slate-600 italic">
                  "{review.institutionResponse.comment}"
                </p>
                <div className="text-[10px] text-muted-foreground text-right">
                  {new Date(review.institutionResponse.respondedAt).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
