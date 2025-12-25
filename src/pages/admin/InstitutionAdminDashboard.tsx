import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { LeadManagement } from '@/components/monetization/LeadManagement';
import { analyticsAPI } from '@/lib/api-client';
import { InstitutionAnalyticsDashboard } from '@/components/admin/InstitutionAnalyticsDashboard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import {
  Users, TrendingUp, PhoneCall, CheckCircle2, Clock, AlertCircle,
  Download, Filter, RefreshCw, Plus, Settings
} from 'lucide-react';
import { LeadService } from '@/lib/lead-service';
import { Lead, LeadStats } from '@/types/monetization';
import { toast } from 'sonner';

export function InstitutionAdminDashboard() {
  const navigate = useNavigate();
  const [institutionId, setInstitutionId] = useState<string | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'year'>('month');

  // Get institution ID from session/context (placeholder - replace with actual auth)
  useEffect(() => {
    // This should come from your auth context
    const mockInstitutionId = localStorage.getItem('institutionId') || 'inst_demo_123';
    setInstitutionId(mockInstitutionId);
  }, []);

  // Load leads and stats
  useEffect(() => {
    if (institutionId) {
      loadData();
    }
  }, [institutionId, selectedPeriod]);

  const loadData = async () => {
    if (!institutionId) return;
    
    setIsLoading(true);
    try {
      // Load leads
      const leadsData = await LeadService.getInstitutionLeads(institutionId, {
        limit: 100,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      setLeads(leadsData);

      // Load stats
      const statsData = await LeadService.getLeadStats(institutionId, selectedPeriod);
      setStats(statsData);

      // Load analytics report
      const analyticsResponse = await analyticsAPI.getReport('institution', institutionId);
      if (analyticsResponse.success) {
        setAnalyticsData(analyticsResponse.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimLead = async (leadId: string) => {
    try {
      const userId = localStorage.getItem('userId') || 'user_demo';
      await LeadService.claimLead(leadId, userId);
      await loadData();
      toast.success('Lead claimed successfully');
    } catch (error) {
      console.error('Error claiming lead:', error);
      toast.error('Failed to claim lead');
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, status: Lead['status']) => {
    try {
      const userId = localStorage.getItem('userId') || 'user_demo';
      await LeadService.updateLeadStatus(leadId, status, userId);
      await loadData();
      toast.success(`Lead status updated to ${status}`);
    } catch (error) {
      console.error('Error updating lead:', error);
      toast.error('Failed to update lead status');
    }
  };

  const handleExportLeads = async () => {
    try {
      if (!institutionId) return;
      const csv = await LeadService.exportLeadsToCSV(institutionId);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Leads exported successfully');
    } catch (error) {
      console.error('Error exporting leads:', error);
      toast.error('Failed to export leads');
    }
  };

  // Chart data
  const chartData = [
    { name: 'New', value: stats?.totalLeads || 0, fill: '#3b82f6' },
    { name: 'Claimed', value: stats?.claimedLeads || 0, fill: '#eab308' },
    { name: 'Converted', value: stats?.convertedLeads || 0, fill: '#10b981' },
  ];

  const dailyLeadsData = [
    { day: 'Mon', leads: 12 },
    { day: 'Tue', leads: 19 },
    { day: 'Wed', leads: 15 },
    { day: 'Thu', leads: 25 },
    { day: 'Fri', leads: 22 },
    { day: 'Sat', leads: 8 },
    { day: 'Sun', leads: 5 },
  ];

  if (isLoading || !stats) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center space-y-4">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-heading">Institution Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage leads and track institution performance</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={loadData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportLeads}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button 
              size="sm" 
              onClick={() => navigate('/institution/settings')}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
            <TabsTrigger value="leads">Lead Management</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardDescription>Total Leads</CardDescription>
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-3xl">{stats.totalLeads}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">in {stats.period}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardDescription>Claimed</CardDescription>
                    <CheckCircle2 className="h-5 w-5 text-amber-500" />
                  </div>
                  <CardTitle className="text-3xl">{stats.claimedLeads}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {stats.totalLeads > 0 ? Math.round((stats.claimedLeads / stats.totalLeads) * 100) : 0}% claimed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardDescription>Converted</CardDescription>
                    <TrendingUp className="h-5 w-5 text-green-500" />
                  </div>
                  <CardTitle className="text-3xl">{stats.convertedLeads}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {stats.conversionRate}% conversion rate
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardDescription>Avg Lead Score</CardDescription>
                    <AlertCircle className="h-5 w-5 text-blue-500" />
                  </div>
                  <CardTitle className="text-3xl">{stats.averageScore}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">out of 100</p>
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Lead Status Distribution */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Lead Distribution</CardTitle>
                  <CardDescription>By status</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.name}: ${entry.value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Daily Leads Trend */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Lead Trend</CardTitle>
                  <CardDescription>Last 7 days</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={dailyLeadsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="leads" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            {analyticsData ? (
              <InstitutionAnalyticsDashboard data={analyticsData} />
            ) : (
              <div className="flex items-center justify-center h-64 border rounded-xl border-dashed">
                <p className="text-muted-foreground">Loading analytics report...</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="leads">
            {/* Period Selector */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm font-medium">Time Period:</span>
              <div className="flex gap-1">
                {(['today', 'week', 'month', 'year'] as const).map((period) => (
                  <Button
                    key={period}
                    variant={selectedPeriod === period ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPeriod(period)}
                  >
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Lead Management Component */}
            {stats && leads.length > 0 && (
              <LeadManagement
                institutionId={institutionId}
                userId={localStorage.getItem('userId') || 'user_demo'}
                leads={leads}
                stats={stats}
                onClaimLead={handleClaimLead}
                onUpdateLeadStatus={handleUpdateLeadStatus}
              />
            )}

            {/* Empty State */}
            {leads.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Leads Yet</h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    Leads will appear here when students start inquiring about your institution.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}