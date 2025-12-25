import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  Eye, Click, Share2, MessageSquare, TrendingUp, Users, AlertCircle,
  Download, ArrowUpRight, ArrowDownRight
} from 'lucide-react';

interface AnalyticsData {
  profileViews: number;
  profileViewsTrend: number;
  websiteClicks: number;
  websiteClicksTrend: number;
  phoneClicks: number;
  emailClicks: number;
  comparisonAdds: number;
  searchAppearances: number;
  totalLeads: number;
  leadsTrend: number;
  conversionRate: number;
  conversionTrend: number;
  topSources: Array<{ source: string; count: number }>;
  topSearchTerms: Array<{ term: string; count: number }>;
  dailyViews: Array<{ date: string; views: number; clicks: number }>;
  sourceBreakdown: Array<{ name: string; value: number; fill: string }>;
}

interface InstitutionAnalyticsDashboardProps {
  data: AnalyticsData;
  isLoading?: boolean;
}

export function InstitutionAnalyticsDashboard({ data, isLoading = false }: InstitutionAnalyticsDashboardProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  const TrendIcon = (trend: number) => {
    return trend >= 0 ? (
      <ArrowUpRight className="h-4 w-4 text-green-600" />
    ) : (
      <ArrowDownRight className="h-4 w-4 text-red-600" />
    );
  };

  const TrendColor = (trend: number) => {
    return trend >= 0 ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Profile Views</CardDescription>
              <Eye className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.profileViews.toLocaleString()}</div>
            <p className={`text-xs mt-1 ${TrendColor(data.profileViewsTrend)}`}>
              {data.profileViewsTrend >= 0 ? '+' : ''}{data.profileViewsTrend}% vs last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Website Clicks</CardDescription>
              <Click className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.websiteClicks}</div>
            <p className={`text-xs mt-1 ${TrendColor(data.websiteClicksTrend)}`}>
              {data.websiteClicksTrend >= 0 ? '+' : ''}{data.websiteClicksTrend}% vs last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Phone Clicks</CardDescription>
              <MessageSquare className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.phoneClicks}</div>
            <p className="text-xs mt-1 text-muted-foreground">Direct contacts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Email Clicks</CardDescription>
              <Share2 className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.emailClicks}</div>
            <p className="text-xs mt-1 text-muted-foreground">Inquiries</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Added to Comparison</CardDescription>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.comparisonAdds}</div>
            <p className="text-xs mt-1 text-muted-foreground">Shortlisted by students</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Conversion Rate</CardDescription>
              <Users className="h-4 w-4 text-red-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.conversionRate}%</div>
            <p className={`text-xs mt-1 ${TrendColor(data.conversionTrend)}`}>
              {data.conversionTrend >= 0 ? '+' : ''}{data.conversionTrend}% vs last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Views and Clicks */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profile Activity</CardTitle>
            <CardDescription>Views and clicks over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.dailyViews}>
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
                  name="Views"
                />
                <Line
                  type="monotone"
                  dataKey="clicks"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Clicks"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Source Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Traffic Sources</CardTitle>
            <CardDescription>Where visitors come from</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.sourceBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.sourceBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Sources and Search Terms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Lead Sources</CardTitle>
            <CardDescription>Where most inquiries come from</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.topSources.map((source, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm capitalize">{source.source}</p>
                  </div>
                  <Badge variant="secondary">{source.count} inquiries</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Search Terms</CardTitle>
            <CardDescription>Keywords leading to your profile</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.topSearchTerms.map((term, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">"{term.term}"</p>
                  </div>
                  <Badge variant="secondary">{term.count} times</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Button */}
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => {
          const csvContent = "data:text/csv;charset=utf-8," 
            + "Date,Views,Clicks,Leads\n"
            + data.dailyViews.map(e => `${e.date},${e.views},${e.clicks},${e.leads || 0}`).join("\n");
          
          const encodedUri = encodeURI(csvContent);
          const link = document.createElement("a");
          link.setAttribute("href", encodedUri);
          link.setAttribute("download", "institution_analytics.csv");
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }}>
          <Download className="h-4 w-4 mr-2" />
          Download CSV Report
        </Button>
      </div>
    </div>
  );
}
