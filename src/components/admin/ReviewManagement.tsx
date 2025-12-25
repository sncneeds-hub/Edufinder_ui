import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageSquare, Star, ThumbsUp, Reply, Flag, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { reviewAPI } from '@/lib/api-client';
import { Review, updateReview } from '@/lib/db';

interface ReviewManagementProps {
  institutionId: string;
}

export function ReviewManagement({ institutionId }: ReviewManagementProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'published' | 'pending' | 'rejected'>('all');
  const [respondingTo, setRespondingTo] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, [institutionId]);

  const loadReviews = async () => {
    setIsLoading(true);
    try {
      const response = await reviewAPI.getByInstitution(institutionId, 'all');
      if (response.success && response.data) {
        setReviews(response.data as any || []);
      } else {
        setReviews([]);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
      toast.error('Failed to load reviews');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRespond = async (reviewId: string) => {
    if (!responseText.trim()) {
      toast.error('Response cannot be empty');
      return;
    }

    try {
      await updateReview(reviewId, {
        response: responseText,
        updatedAt: new Date().toISOString()
      });
      
      toast.success('Response posted successfully');
      setRespondingTo(null);
      setResponseText('');
      loadReviews();
    } catch (error) {
      toast.error('Failed to post response');
    }
  };

  const handleStatusChange = async (reviewId: string, status: 'published' | 'rejected' | 'pending') => {
    try {
      await updateReview(reviewId, { status });
      toast.success(`Review ${status} successfully`);
      loadReviews();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleVerify = async (reviewId: string, isVerified: boolean) => {
    try {
      await updateReview(reviewId, { isVerified });
      toast.success(isVerified ? 'Reviewer verified' : 'Verification removed');
      loadReviews();
    } catch (error) {
      toast.error('Failed to update verification');
    }
  };

  const filteredReviews = reviews.filter(review => {
    if (activeTab === 'all') return true;
    return review.status === activeTab;
  });

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(r => r.rating === rating).length,
    percentage: reviews.length > 0 
      ? Math.round((reviews.filter(r => r.rating === rating).length / reviews.length) * 100)
      : 0,
  }));

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">{avgRating}</div>
              <div className="flex justify-center mb-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <Star 
                    key={i} 
                    className={cn(
                      "h-5 w-5",
                      i <= parseFloat(avgRating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                    )}
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">{reviews.length} reviews</p>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardContent className="pt-6">
            <div className="space-y-2">
              {ratingDistribution.map(({ rating, count, percentage }) => (
                <div key={rating} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-16">
                    <span className="text-sm font-medium">{rating}</span>
                    <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                  </div>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-400 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-12 text-right">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reviews List */}
      <Card>
        <CardHeader>
          <CardTitle>Student Reviews</CardTitle>
          <CardDescription>View and respond to student feedback</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">All Reviews ({reviews.length})</TabsTrigger>
              <TabsTrigger value="published">
                Published ({reviews.filter(r => r.status === 'published').length})
              </TabsTrigger>
              <TabsTrigger value="pending">
                Pending ({reviews.filter(r => r.status === 'pending').length})
              </TabsTrigger>
              <TabsTrigger value="rejected">
                Rejected ({reviews.filter(r => r.status === 'rejected').length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4">
              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : filteredReviews.length > 0 ? (
                filteredReviews.map((review) => (
                  <div 
                    key={review.id}
                    className={cn(
                      "border rounded-lg p-4",
                      review.status === 'rejected' && "border-red-300 bg-red-50/50",
                      review.status === 'pending' && "border-yellow-300 bg-yellow-50/50",
                      review.status === 'published' && "border-green-300 bg-green-50/50",
                      review.isVerified && "border-l-4 border-l-blue-500"
                    )}
                  >
                    {/* Review Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          {review.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold">{review.userName}</span>
                            {review.status === 'rejected' && (
                              <Badge variant="outline" className="text-red-600 border-red-300">
                                Rejected
                              </Badge>
                            )}
                            {review.status === 'pending' && (
                              <Badge variant="outline" className="text-yellow-600 border-yellow-300">
                                Pending
                              </Badge>
                            )}
                            {review.status === 'published' && (
                              <Badge variant="outline" className="text-green-600 border-green-300">
                                Published
                              </Badge>
                            )}
                            {review.isVerified && (
                              <Badge variant="outline" className="text-blue-600 border-blue-300">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map(i => (
                                <Star 
                                  key={i}
                                  className={cn(
                                    "h-4 w-4",
                                    i <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                                  )}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Review Content */}
                    <p className="text-sm text-muted-foreground mb-3">{review.comment}</p>

                    {/* Review Actions */}
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <Button variant="ghost" size="sm" className="h-8">
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        Helpful ({review.helpfulVotes || 0})
                      </Button>
                      {!review.response && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 bg-primary/5 text-primary border-primary/20 hover:bg-primary hover:text-white"
                          onClick={() => setRespondingTo(review.id)}
                        >
                          <Reply className="h-3 w-3 mr-1" />
                          Respond
                        </Button>
                      )}
                      
                      {review.status !== 'published' && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 border-green-200 text-green-600 hover:bg-green-50"
                          onClick={() => handleStatusChange(review.id, 'published')}
                        >
                          Approve
                        </Button>
                      )}
                      
                      {review.status !== 'rejected' && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 border-red-200 text-red-600 hover:bg-red-50"
                          onClick={() => handleStatusChange(review.id, 'rejected')}
                        >
                          Reject
                        </Button>
                      )}

                      <Button 
                        variant="outline" 
                        size="sm" 
                        className={cn(
                          "h-8 gap-1",
                          review.isVerified ? "border-blue-200 text-blue-600 bg-blue-50" : "text-muted-foreground"
                        )}
                        onClick={() => handleVerify(review.id, !review.isVerified)}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {review.isVerified ? 'Verified' : 'Verify Student'}
                      </Button>
                    </div>

                    {/* Institution Response */}
                    {review.response && (
                      <div className="ml-8 mt-3 p-4 bg-primary/5 border border-primary/10 rounded-xl space-y-2">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-primary">Official Response</Badge>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase">Institution Admin</span>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 text-[10px] text-muted-foreground hover:text-primary"
                            onClick={() => {
                              setRespondingTo(review.id);
                              setResponseText(review.response || '');
                            }}
                          >
                            Edit
                          </Button>
                        </div>
                        <p className="text-sm text-foreground/80 leading-relaxed font-medium">{review.response}</p>
                      </div>
                    )}

                    {/* Response Form */}
                    {respondingTo === review.id && (
                      <div className="ml-8 mt-3 space-y-3">
                        <Textarea
                          value={responseText}
                          onChange={(e) => setResponseText(e.target.value)}
                          placeholder="Write your response..."
                          className="min-h-[100px]"
                        />
                        <div className="flex gap-2">
                          <Button onClick={() => handleRespond(review.id)}>
                            Post Response
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={() => {
                              setRespondingTo(null);
                              setResponseText('');
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <h3 className="text-lg font-semibold mb-2">
                    {activeTab === 'all' ? 'No reviews yet' : `No ${activeTab} reviews`}
                  </h3>
                  <p className="text-muted-foreground">
                    {activeTab === 'all' 
                      ? 'Reviews will appear here once students start leaving feedback'
                      : `No reviews with ${activeTab} status`
                    }
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
