import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, MessageSquare, Plus, Check, X, Eye, Trash2, Star, ShieldCheck, HelpCircle, Save } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { reviewAPI, blogAPI, faqAPI } from "@/lib/api-client";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function AdminCMSPage() {
  const [activeTab, setActiveTab] = useState("blog");
  const [blogs, setBlogs] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Blog form state
  const [isBlogDialogOpen, setIsBlogDialogOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<any>(null);
  const [blogForm, setBlogForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "",
    image: "",
    isPublished: false,
    author: { name: "Admin" }
  });

  // FAQ form state
  const [isFaqDialogOpen, setIsFaqDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<any>(null);
  const [faqForm, setFaqForm] = useState({
    question: "",
    answer: "",
    category: "",
    isPublished: true,
    order: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [blogsRes, reviewsRes, faqsRes] = await Promise.all([
        blogAPI.getAll({ isPublished: 'all' }),
        reviewAPI.getByInstitution('', 'pending'),
        faqAPI.getAll({ isPublished: 'all' })
      ]);
      
      if (blogsRes.success) setBlogs(blogsRes.data?.data || []);
      if (reviewsRes.success) setReviews(reviewsRes.data || []);
      if (faqsRes.success) setFaqs(faqsRes.data || []);
    } catch (error) {
      console.error("Failed to load CMS data", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Blog Handlers
  const handleSaveBlog = async () => {
    try {
      let res;
      if (editingBlog) {
        res = await blogAPI.update(editingBlog._id || editingBlog.id, blogForm);
      } else {
        res = await blogAPI.create(blogForm);
      }

      if (res.success) {
        toast.success(editingBlog ? "Blog updated" : "Blog created");
        setIsBlogDialogOpen(false);
        setEditingBlog(null);
        loadData();
      } else {
        toast.error(res.error?.message || "Failed to save blog");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleEditBlog = (blog: any) => {
    setEditingBlog(blog);
    setBlogForm({
      title: blog.title,
      excerpt: blog.excerpt || "",
      content: blog.content,
      category: blog.category,
      image: blog.image || "",
      isPublished: blog.isPublished,
      author: blog.author || { name: "Admin" }
    });
    setIsBlogDialogOpen(true);
  };

  const handleDeleteBlog = async (id: string) => {
    if (!confirm("Are you sure you want to delete this article?")) return;
    try {
      await blogAPI.delete(id);
      toast.success("Article deleted");
      loadData();
    } catch (error) {
      toast.error("Failed to delete article");
    }
  };

  // FAQ Handlers
  const handleSaveFaq = async () => {
    try {
      let res;
      if (editingFaq) {
        res = await faqAPI.update(editingFaq._id || editingFaq.id, faqForm);
      } else {
        res = await faqAPI.create(faqForm);
      }

      if (res.success) {
        toast.success(editingFaq ? "FAQ updated" : "FAQ created");
        setIsFaqDialogOpen(false);
        setEditingFaq(null);
        loadData();
      } else {
        toast.error(res.error?.message || "Failed to save FAQ");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleEditFaq = (faq: any) => {
    setEditingFaq(faq);
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      isPublished: faq.isPublished,
      order: faq.order || 0
    });
    setIsFaqDialogOpen(true);
  };

  const handleDeleteFaq = async (id: string) => {
    if (!confirm("Are you sure you want to delete this FAQ?")) return;
    try {
      await faqAPI.delete(id);
      toast.success("FAQ deleted");
      loadData();
    } catch (error) {
      toast.error("Failed to delete FAQ");
    }
  };

  const handleReviewAction = async (reviewId: string, action: 'approve' | 'reject', rejectionReason?: string) => {
    try {
      if (action === 'approve') {
        await reviewAPI.updateStatus(reviewId, 'published');
        toast.success("Review approved");
      } else {
        await reviewAPI.updateStatus(reviewId, 'rejected', rejectionReason);
        toast.success("Review rejected");
      }
      loadData();
    } catch (error) {
      toast.error("Failed to update review");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold font-heading">Content & Moderation</h2>
            <p className="text-sm text-muted-foreground">Manage blog posts, FAQs, and user reviews</p>
          </div>
        </div>

        <Tabs defaultValue="blog" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border p-1 h-auto grid grid-cols-3 gap-1 rounded-xl w-full max-w-lg">
            <TabsTrigger value="blog" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <FileText className="h-4 w-4 mr-2" /> Blogs
            </TabsTrigger>
            <TabsTrigger value="reviews" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <MessageSquare className="h-4 w-4 mr-2" /> Reviews
            </TabsTrigger>
            <TabsTrigger value="faq" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <HelpCircle className="h-4 w-4 mr-2" /> FAQs
            </TabsTrigger>
          </TabsList>

          {/* Blog Content */}
          <TabsContent value="blog" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Articles</CardTitle>
                  <CardDescription>Published and drafted content</CardDescription>
                </div>
                <Button onClick={() => {
                  setEditingBlog(null);
                  setBlogForm({
                    title: "",
                    excerpt: "",
                    content: "",
                    category: "",
                    image: "",
                    isPublished: false,
                    author: { name: "Admin" }
                  });
                  setIsBlogDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" /> New Article
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {isLoading ? (
                    <div className="text-center py-8">Loading blogs...</div>
                  ) : blogs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">No articles found</div>
                  ) : (
                    blogs.map((blog) => (
                      <div key={blog._id || blog.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-lg border">
                        <div className="flex gap-4">
                          <div className="h-20 w-32 bg-slate-200 rounded-md shrink-0 overflow-hidden">
                            {blog.image && <img src={blog.image} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-base">{blog.title}</h4>
                              {!blog.isPublished && <Badge variant="outline" className="text-[10px]">Draft</Badge>}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {blog.excerpt}
                            </p>
                            <div className="flex items-center gap-3 mt-3">
                              <Badge variant="secondary" className="text-[10px]">{blog.category}</Badge>
                              <span className="text-xs text-slate-500">
                                {blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : 'Unknown date'}
                              </span>
                              <span className="text-xs text-slate-500">By {blog.author?.name || 'Admin'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEditBlog(blog)}><FileText className="h-4 w-4" /></Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-500"
                            onClick={() => handleDeleteBlog(blog._id || blog.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reviews Moderation */}
          <TabsContent value="reviews" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Pending Reviews</CardTitle>
                <CardDescription>User submitted reviews awaiting approval</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {isLoading ? (
                    <div className="text-center py-8">Loading reviews...</div>
                  ) : reviews.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">No pending reviews</div>
                  ) : (
                    reviews.map((review) => (
                      <div key={review.id} className="p-6 bg-white border rounded-2xl hover:shadow-md transition-shadow">
                        <div className="flex flex-col md:flex-row items-start justify-between gap-6">
                          <div className="flex gap-4">
                            <Avatar className="h-12 w-12 ring-2 ring-primary/10">
                              <AvatarFallback className="bg-primary/5 text-primary font-bold">
                                {review.userName ? review.userName[0] : 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-lg">{review.userName}</span>
                                {review.isVerifiedStudent && (
                                  <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-100 flex items-center gap-1">
                                    <ShieldCheck className="h-3 w-3" /> Verified Student
                                  </Badge>
                                )}
                                <span className="text-xs text-muted-foreground bg-slate-100 px-2 py-0.5 rounded-full">
                                  ID: {review.id?.substring(0, 8)}...
                                </span>
                              </div>
                              <div className="flex items-center gap-1 bg-amber-50 w-fit px-2 py-0.5 rounded-md border border-amber-100">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} className={`h-3 w-3 ${i < review.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} />
                                ))}
                                <span className="text-xs font-bold text-amber-700 ml-1">{review.rating}/5</span>
                              </div>
                              <div className="text-sm text-slate-700 leading-relaxed border-l-4 border-slate-100 pl-4 py-1 italic">
                                "{review.comment}"
                              </div>
                              
                              {(review.pros || review.cons) && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                                  {review.pros && (
                                    <div className="bg-green-50/50 p-2 rounded-lg border border-green-100">
                                      <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">Pros</span>
                                      <p className="text-xs text-slate-600 line-clamp-2">{review.pros}</p>
                                    </div>
                                  )}
                                  {review.cons && (
                                    <div className="bg-red-50/50 p-2 rounded-lg border border-red-100">
                                      <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Cons</span>
                                      <p className="text-xs text-slate-600 line-clamp-2">{review.cons}</p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto shrink-0">
                            <Button 
                              className="flex-1 bg-green-600 hover:bg-green-700 font-bold shadow-sm"
                              onClick={() => handleReviewAction(review.id, 'approve')}
                            >
                              <Check className="h-4 w-4 mr-2" /> Approve
                            </Button>
                            
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 font-bold"
                                >
                                  <X className="h-4 w-4 mr-2" /> Reject
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Reject Review</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                  <div className="space-y-2">
                                    <label className="text-sm font-bold">Reason for Rejection</label>
                                    <Textarea 
                                      placeholder="Explain why this review was rejected (this will be shown to the user)"
                                      className="min-h-[100px]"
                                      id="rejection-reason"
                                    />
                                  </div>
                                  <Button 
                                    className="w-full bg-red-600 hover:bg-red-700 font-bold"
                                    onClick={() => {
                                      const reason = (document.getElementById('rejection-reason') as HTMLTextAreaElement).value;
                                      handleReviewAction(review.id, 'reject', reason);
                                    }}
                                  >
                                    Confirm Rejection
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* FAQ Content */}
          <TabsContent value="faq" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Frequently Asked Questions</CardTitle>
                  <CardDescription>Manage your help center content</CardDescription>
                </div>
                <Button onClick={() => {
                  setEditingFaq(null);
                  setFaqForm({
                    question: "",
                    answer: "",
                    category: "",
                    isPublished: true,
                    order: 0
                  });
                  setIsFaqDialogOpen(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" /> Add FAQ
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {isLoading ? (
                    <div className="text-center py-8">Loading FAQs...</div>
                  ) : faqs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">No FAQs found</div>
                  ) : (
                    faqs.map((faq) => (
                      <div key={faq._id || faq.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-lg border">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-base">{faq.question}</h4>
                            {!faq.isPublished && <Badge variant="outline" className="text-[10px]">Hidden</Badge>}
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <Badge variant="secondary" className="text-[10px]">{faq.category}</Badge>
                            <span className="text-xs text-slate-500">Order: {faq.order}</span>
                            <span className="text-xs text-slate-500">{faq.helpfulCount || 0} Helpful</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEditFaq(faq)}><FileText className="h-4 w-4" /></Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-500"
                            onClick={() => handleDeleteFaq(faq._id || faq.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Blog Editor Dialog */}
      <Dialog open={isBlogDialogOpen} onOpenChange={setIsBlogDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingBlog ? "Edit Article" : "New Article"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input 
                  value={blogForm.title} 
                  onChange={e => setBlogForm({...blogForm, title: e.target.value})}
                  placeholder="Article title"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input 
                  value={blogForm.category} 
                  onChange={e => setBlogForm({...blogForm, category: e.target.value})}
                  placeholder="e.g. Admissions, Tips, Trends"
                />
              </div>
              <div className="space-y-2">
                <Label>Featured Image URL</Label>
                <Input 
                  value={blogForm.image} 
                  onChange={e => setBlogForm({...blogForm, image: e.target.value})}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label>Excerpt</Label>
                <Textarea 
                  value={blogForm.excerpt} 
                  onChange={e => setBlogForm({...blogForm, excerpt: e.target.value})}
                  placeholder="Short summary for the listing page"
                  className="h-24"
                />
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="isPublished" 
                  checked={blogForm.isPublished}
                  onChange={e => setBlogForm({...blogForm, isPublished: e.target.checked})}
                />
                <Label htmlFor="isPublished">Publish Article</Label>
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Content (HTML supported)</Label>
                <Textarea 
                  value={blogForm.content} 
                  onChange={e => setBlogForm({...blogForm, content: e.target.value})}
                  placeholder="Full article content"
                  className="min-h-[350px]"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBlogDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveBlog} className="bg-primary text-white">
              <Save className="h-4 w-4 mr-2" /> {editingBlog ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* FAQ Editor Dialog */}
      <Dialog open={isFaqDialogOpen} onOpenChange={setIsFaqDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingFaq ? "Edit FAQ" : "New FAQ"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Input 
                value={faqForm.category} 
                onChange={e => setFaqForm({...faqForm, category: e.target.value})}
                placeholder="e.g. Admissions, Technical, Account"
              />
            </div>
            <div className="space-y-2">
              <Label>Question</Label>
              <Input 
                value={faqForm.question} 
                onChange={e => setFaqForm({...faqForm, question: e.target.value})}
                placeholder="The question text"
              />
            </div>
            <div className="space-y-2">
              <Label>Answer</Label>
              <Textarea 
                value={faqForm.answer} 
                onChange={e => setFaqForm({...faqForm, answer: e.target.value})}
                placeholder="The detailed answer"
                className="h-32"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Display Order</Label>
                <Input 
                  type="number"
                  value={faqForm.order} 
                  onChange={e => setFaqForm({...faqForm, order: parseInt(e.target.value)})}
                />
              </div>
              <div className="flex items-center gap-2 pt-8">
                <input 
                  type="checkbox" 
                  id="faqPublished" 
                  checked={faqForm.isPublished}
                  onChange={e => setFaqForm({...faqForm, isPublished: e.target.checked})}
                />
                <Label htmlFor="faqPublished">Visible to Users</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFaqDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveFaq} className="bg-primary text-white">
              <Save className="h-4 w-4 mr-2" /> {editingFaq ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
