import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Eye, MousePointerClick, TrendingUp, Users, Search, 
  Calendar, MapPin, Star, Heart 
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface InstitutionAnalyticsProps {
  institutionId: string;
  stats: {
    profileViews: number;
    searchAppearances: number;
    profileClicks: number;
    averageRating: number;
    totalReviews: number;
  };
}

export function InstitutionAnalytics({ institutionId, stats }: InstitutionAnalyticsProps) {
  // Mock data for charts
  const viewsData = [
    { date: 'Mon', views: 145, clicks: 32 },
    { date: 'Tue', views: 178, clicks: 45 },
    { date: 'Wed', views: 162, clicks: 38 },
    { date: 'Thu', views: 210, clicks: 56 },
    { date: 'Fri', views: 198, clicks: 49 },
    { date: 'Sat', views: 124, clicks: 28 },
    { date: 'Sun', views: 98, clicks: 22 },
  ];

  const sourceData = [
    { source: 'Search', value: 45, color: '#3b82f6' },
    { source: 'Direct', value: 25, color: '#10b981' },
    { source: 'Social', value: 15, color: '#f59e0b' },
    { source: 'Referral', value: 15, color: '#8b5cf6' },
  ];

  const topCitiesData = [
    { city: 'Mumbai', searches: 234 },
    { city: 'Delhi', searches: 198 },
    { city: 'Bangalore', searches: 176 },
    { city: 'Pune', searches: 145 },
    { city: 'Hyderabad', searches: 132 },
  ];

  const topCoursesData = [
    { course: 'B.Tech CSE', interest: 89 },
    { course: 'MBA', interest: 76 },
    { course: 'BBA', interest: 64 },
    { course: 'B.Sc', interest: 52 },
    { course: 'M.Tech', interest: 43 },
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-muted-foreground">Total Views</div>
              <Eye className="h-4 w-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold">{stats.profileViews.toLocaleString()}</div>
            <p className="text-xs text-green-600 mt-1">↑ 12.5% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-muted-foreground">Search Appearances</div>
              <Search className="h-4 w-4 text-purple-600" />
            </div>
            <div className="text-2xl font-bold">{stats.searchAppearances.toLocaleString()}</div>
            <p className="text-xs text-green-600 mt-1">↑ 8.3% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-muted-foreground">Click-through Rate</div>
              <MousePointerClick className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl font-bold">
              {((stats.profileClicks / stats.searchAppearances) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-green-600 mt-1">↑ 3.2% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-muted-foreground">Avg Rating</div>
              <Star className="h-4 w-4 text-yellow-500" />
            </div>
            <div className="text-2xl font-bold">{stats.averageRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.totalReviews} reviews</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="traffic">Traffic Sources</TabsTrigger>
          <TabsTrigger value="geography">Geography</TabsTrigger>
          <TabsTrigger value="interests">Course Interests</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Views & Clicks Trend</CardTitle>
              <CardDescription>Last 7 days performance</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={viewsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="views" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="Profile Views"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="clicks" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Profile Clicks"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Engagement Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Avg Time on Page</p>
                      <p className="text-xs text-muted-foreground">How long users stay</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">2m 34s</p>
                    <p className="text-xs text-green-600">↑ 15%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      <Users className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Unique Visitors</p>
                      <p className="text-xs text-muted-foreground">Last 30 days</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">892</p>
                    <p className="text-xs text-green-600">↑ 8%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-pink-100 flex items-center justify-center">
                      <Heart className="h-5 w-5 text-pink-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Saved to Favorites</p>
                      <p className="text-xs text-muted-foreground">Total saves</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">234</p>
                    <p className="text-xs text-green-600">↑ 22%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Profile Completeness</span>
                    <span className="text-sm font-bold">85%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: '85%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Response Rate</span>
                    <span className="text-sm font-bold">92%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: '92%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Review Rating</span>
                    <span className="text-sm font-bold">{stats.averageRating.toFixed(1)}/5.0</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-500" style={{ width: `${(stats.averageRating / 5) * 100}%` }} />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">
                    Your profile is performing better than <strong>78%</strong> of similar institutions
                  </p>
                  <Badge className="bg-green-100 text-green-800 border-green-300">
                    Excellent Performance
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Traffic Sources Tab */}
        <TabsContent value="traffic">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Traffic Sources</CardTitle>
                <CardDescription>Where your visitors come from</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={sourceData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.source}: ${entry.value}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {sourceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Source Breakdown</CardTitle>
                <CardDescription>Detailed traffic analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {sourceData.map((source) => (
                  <div key={source.source} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="h-4 w-4 rounded" 
                        style={{ backgroundColor: source.color }}
                      />
                      <span className="text-sm font-medium">{source.source}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold">{source.value}%</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Geography Tab */}
        <TabsContent value="geography">
          <Card>
            <CardHeader>
              <CardTitle>Top Cities</CardTitle>
              <CardDescription>Where students are searching from</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topCitiesData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="city" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="searches" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Course Interests Tab */}
        <TabsContent value="interests">
          <Card>
            <CardHeader>
              <CardTitle>Most Searched Courses</CardTitle>
              <CardDescription>Which courses generate most interest</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topCoursesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="course" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="interest" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
