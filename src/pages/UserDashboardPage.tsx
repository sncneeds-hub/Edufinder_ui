import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites } from '@/hooks/use-favorites';
import { institutionAPI, reviewAPI, userAPI } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { SEO } from '@/components/SEO';
import { 
  User, LogOut, Heart, MessageSquare, Clock, Settings, 
  Mail, Edit2, Save, X, Star, Building2, MapPin
} from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';

export function UserDashboardPage() {
  const { user, isLoading: authLoading, isAuthenticated, signOut } = useAuth();
  const { favorites } = useFavorites();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [myReviews, setMyReviews] = useState<any[]>([]);
  const [myInstitutions, setMyInstitutions] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/auth/login?redirect=/dashboard');
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    try {
      setIsLoadingData(true);
      // Load user's reviews
      const reviewsPromise = reviewAPI.getByInstitution('', 'all'); // backend should handle this if institutionId is empty or use a specific endpoint

      // Load user's institutions
      const institutionsPromise = institutionAPI.getAll({ 
        userId: user?.id 
      });

      const [reviewsRes, institutionsRes] = await Promise.all([reviewsPromise, institutionsPromise]);
      
      if (reviewsRes.success) setMyReviews(reviewsRes.data as any || []);
      if (institutionsRes.success) setMyInstitutions(institutionsRes.data?.data || []);
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Failed to load your data');
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!displayName.trim()) {
      toast.error('Display name cannot be empty');
      return;
    }

    setIsSaving(true);
    try {
      if (user?.id) {
        await userAPI.update(user.id, { name: displayName });
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Failed to logout');
    }
  };

  if (authLoading || isLoadingData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <>
      <SEO 
        title="My Dashboard - EduFinder India"
        description="Manage your profile, saved institutions, and reviews on EduFinder India."
      />
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <section className="bg-white border-b">
          <div className="container px-4 md:px-6 py-12">
            <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-heading font-bold">{displayName || user.email}</h1>
                  <p className="text-muted-foreground flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    {user.email}
                  </p>
                  {user.role && (
                    <Badge className="mt-2" variant={user.role === 'admin' ? 'default' : 'secondary'}>
                      {user.role}
                    </Badge>
                  )}
                </div>
              </div>
              <Button 
                variant="destructive" 
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <div className="container px-4 md:px-6 py-12">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </TabsTrigger>
              <TabsTrigger value="saved" className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                <span className="hidden sm:inline">Saved</span>
              </TabsTrigger>
              <TabsTrigger value="reviews" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                <span className="hidden sm:inline">My Reviews</span>
              </TabsTrigger>
              <TabsTrigger value="institutions" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                <span className="hidden sm:inline">My Institutions</span>
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                  <CardDescription>Manage your profile information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="displayName">Display Name</Label>
                        <Input
                          id="displayName"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="Enter your name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input 
                          value={user.email} 
                          disabled 
                          className="bg-slate-100"
                        />
                        <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <Label className="text-muted-foreground">Display Name</Label>
                        <p className="text-lg font-medium mt-1">{displayName || 'Not set'}</p>
                      </div>
                      <Separator />
                      <div>
                        <Label className="text-muted-foreground">Email Address</Label>
                        <p className="text-lg font-medium mt-1">{user.email}</p>
                      </div>
                      <Separator />
                      <div>
                        <Label className="text-muted-foreground">User ID</Label>
                        <p className="text-sm font-mono text-muted-foreground mt-1">{user.id}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex gap-2">
                  {isEditing ? (
                    <>
                      <Button 
                        onClick={handleUpdateProfile}
                        disabled={isSaving}
                        className="gap-2"
                      >
                        {isSaving ? 'Saving...' : (
                          <>
                            <Save className="h-4 w-4" />
                            Save Changes
                          </>
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          setIsEditing(false);
                          setDisplayName(user.displayName || '');
                        }}
                        className="gap-2"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button 
                      variant="outline" 
                      onClick={() => setIsEditing(true)}
                      className="gap-2"
                    >
                      <Edit2 className="h-4 w-4" />
                      Edit Profile
                    </Button>
                  )}
                </CardFooter>
              </Card>
            </TabsContent>

            {/* Saved Institutions Tab */}
            <TabsContent value="saved">
              <Card>
                <CardHeader>
                  <CardTitle>Saved Institutions</CardTitle>
                  <CardDescription>Your favorite institutions and institutions you've marked to explore</CardDescription>
                </CardHeader>
                <CardContent>
                  {favorites.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {favorites.map((inst: any) => (
                        <div key={inst.id} className="animate-fade-in">
                          <Card className="overflow-hidden border bg-white shadow-sm hover:shadow-md transition-all">
                            <div className="flex gap-4 p-4">
                              <div className="w-16 h-16 shrink-0 border rounded-lg bg-white p-2">
                                <img src={inst.logo} alt="" className="w-full h-full object-contain" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-base truncate">{inst.name}</h4>
                                <p className="text-xs text-muted-foreground truncate mb-2">{inst.location.city}, {inst.location.country}</p>
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary" className="text-[10px] py-0">{inst.category}</Badge>
                                  <div className="flex items-center text-xs font-bold text-amber-500">
                                    <Star className="h-3 w-3 fill-current mr-1" />
                                    {inst.rating}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex border-t bg-slate-50/50 p-2 gap-2">
                              <Button variant="ghost" size="sm" className="flex-1 rounded-lg text-xs font-bold" asChild>
                                <Link to={`/institution/${inst.id}`}>View Details</Link>
                              </Button>
                            </div>
                          </Card>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                      <h3 className="text-lg font-bold mb-2">No saved institutions yet</h3>
                      <p className="text-muted-foreground mb-6">Start exploring and save your favorite institutions</p>
                      <Button asChild>
                        <Link to="/search">Explore Institutions</Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* My Reviews Tab */}
            <TabsContent value="reviews">
              <Card>
                <CardHeader>
                  <CardTitle>My Reviews</CardTitle>
                  <CardDescription>Reviews you've submitted to institutions</CardDescription>
                </CardHeader>
                <CardContent>
                  {myReviews.length > 0 ? (
                    <div className="grid gap-4">
                      {myReviews.map((review: any) => (
                        <div key={review.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold">{review.institutionName || 'Institution'}</span>
                                <div className="flex gap-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star 
                                      key={i}
                                      className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(review.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                      <h3 className="text-lg font-bold mb-2">No reviews yet</h3>
                      <p className="text-muted-foreground mb-6">Share your experience with institutions you've attended</p>
                      <Button asChild>
                        <a href="/search">Find & Review Institutions</a>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* My Institutions Tab */}
            <TabsContent value="institutions">
              <Card>
                <CardHeader>
                  <CardTitle>My Institutions</CardTitle>
                  <CardDescription>Institutions you've registered and their verification status</CardDescription>
                </CardHeader>
                <CardContent>
                  {myInstitutions.length > 0 ? (
                    <div className="grid gap-6">
                      {myInstitutions.map((inst: any) => (
                        <div key={inst.id} className="flex flex-col md:flex-row items-center md:items-start gap-6 p-6 border rounded-xl bg-white">
                          <div className="h-16 w-16 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                            <Building2 className="h-8 w-8 text-primary" />
                          </div>
                          <div className="flex-1 space-y-2 text-center md:text-left">
                            <div className="flex flex-col md:flex-row md:items-center gap-2">
                              <h4 className="text-xl font-bold">{inst.name}</h4>
                              <div className="flex gap-2 justify-center md:justify-start">
                                <Badge variant={
                                  inst.status === 'approved' ? 'default' : 
                                  inst.status === 'rejected' ? 'destructive' : 'outline'
                                }>
                                  {inst.status.charAt(0).toUpperCase() + inst.status.slice(1)}
                                </Badge>
                                {inst.email_verified === "1" ? (
                                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">
                                    Email Verified
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-amber-600 border-amber-200">
                                    Email Pending
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <p className="text-muted-foreground text-sm line-clamp-2">{inst.description}</p>
                            <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-2">
                              <div className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {inst.city}, {inst.state}
                              </div>
                              <div className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" /> Submitted on {new Date(inst.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <Link to={`/institution/${inst.slug}`}>View Profile</Link>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                      <h3 className="text-lg font-bold mb-2">No institutions registered</h3>
                      <p className="text-muted-foreground mb-6">Are you an institution owner? Get listed today!</p>
                      <Button asChild>
                        <Link to="/add-institution">Register Your Institution</Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}