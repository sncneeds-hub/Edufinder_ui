import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  GraduationCap,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Download,
  Search,
  Filter,
} from 'lucide-react';
import { Lead, LeadStats } from '@/types/monetization';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getLeadsByInstitution, getLeadStats, updateLeadStatus, canClaimLead, exportLeadsToCSV, downloadCSV } from '@/lib/lead-manager';
import { toast } from 'sonner';
import { LeadDetailsPanel } from '@/components/lead/LeadDetailsPanel';

interface LeadManagementProps {
  institutionId: string;
  userId?: string;
  leads?: Lead[];
  stats?: LeadStats | null;
  onClaimLead?: (leadId: string) => Promise<void>;
  onUpdateLeadStatus?: (leadId: string, status: Lead['status']) => Promise<void>;
}

export function LeadManagement({ 
  institutionId, 
  userId, 
  leads: providedLeads,
  stats: providedStats,
  onClaimLead,
  onUpdateLeadStatus
}: LeadManagementProps) {
  const [internalLeads, setInternalLeads] = useState<Lead[]>([]);
  const [internalStats, setInternalStats] = useState<LeadStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Lead['status'] | 'all'>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(!providedLeads);
  const [isExporting, setIsExporting] = useState(false);

  // Use provided data or fetch
  const leads = providedLeads || internalLeads;
  const stats = providedStats || internalStats;

  // Load leads and stats if not provided
  useEffect(() => {
    if (!providedLeads) {
      loadLeadsData();
    }
  }, [institutionId, providedLeads]);

  async function loadLeadsData() {
    setIsLoading(true);
    try {
      const [leadsData, statsData] = await Promise.all([
        getLeadsByInstitution(institutionId),
        getLeadStats(institutionId, 'month'),
      ]);
      setInternalLeads(leadsData);
      setInternalStats(statsData);
    } catch (error) {
      console.error('Error loading leads:', error);
      toast.error('Failed to load leads');
    } finally {
      setIsLoading(false);
    }
  }

  // Handle lead claim
  async function handleClaimLead(leadId: string) {
    if (onClaimLead) {
      await onClaimLead(leadId);
      return;
    }

    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return;

    if (!canClaimLead(lead)) {
      toast.error('This lead is no longer available for claiming (48-hour window expired)');
      return;
    }

    try {
      await updateLeadStatus(leadId, 'claimed', userId);
      toast.success('Lead claimed successfully!');
      loadLeadsData();
    } catch (error) {
      console.error('Error claiming lead:', error);
      toast.error('Failed to claim lead');
    }
  }

  // Handle status update
  async function handleUpdateLeadStatus(leadId: string, status: Lead['status']) {
    if (onUpdateLeadStatus) {
      await onUpdateLeadStatus(leadId, status);
      return;
    }

    try {
      await updateLeadStatus(leadId, status, userId);
      toast.success(`Lead status updated to ${status}`);
      loadLeadsData();
      if (selectedLead?.id === leadId) {
        const updatedLead = leads.find((l) => l.id === leadId);
        if (updatedLead) {
          setSelectedLead({ ...updatedLead, status });
        }
      }
    } catch (error) {
      console.error('Error updating lead status:', error);
      toast.error('Failed to update lead status');
    }
  }

  // Handle CSV export
  function handleExportCSV() {
    setIsExporting(true);
    try {
      const csvContent = exportLeadsToCSV(filteredLeads);
      const timestamp = new Date().toISOString().split('T')[0];
      downloadCSV(csvContent, `leads-export-${timestamp}.csv`);
      toast.success('Leads exported successfully!');
    } catch (error) {
      console.error('Error exporting leads:', error);
      toast.error('Failed to export leads');
    } finally {
      setIsExporting(false);
    }
  }

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      (lead.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (lead.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (lead.interestedIn || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const statusColors = {
    new: 'bg-blue-500',
    claimed: 'bg-yellow-500',
    contacted: 'bg-purple-500',
    converted: 'bg-green-500',
    lost: 'bg-gray-500',
  };

  const statusIcons = {
    new: Clock,
    claimed: CheckCircle,
    contacted: Phone,
    converted: TrendingUp,
    lost: XCircle,
  };

  const getLeadScore = (lead: Lead) => {
    if (!lead.score) return null;
    if (lead.score >= 80) return { label: 'Hot', color: 'text-red-600 bg-red-100' };
    if (lead.score >= 60) return { label: 'Warm', color: 'text-orange-600 bg-orange-100' };
    return { label: 'Cold', color: 'text-blue-600 bg-blue-100' };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading leads...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Failed to load lead statistics</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Leads</CardDescription>
            <CardTitle className="text-3xl">{stats.totalLeads}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Claimed</CardDescription>
            <CardTitle className="text-3xl">{stats.claimedLeads}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Converted</CardDescription>
            <CardTitle className="text-3xl">{stats.convertedLeads}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Conversion Rate</CardDescription>
            <CardTitle className="text-3xl">{stats.conversionRate}%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <CardTitle>Lead Management</CardTitle>
              <CardDescription>Track and manage your student inquiries</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleExportCSV}
                disabled={isExporting || filteredLeads.length === 0}
              >
                <Download className="w-4 h-4 mr-2" />
                {isExporting ? 'Exporting...' : 'Export CSV'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or course..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as Lead['status'] | 'all')}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="claimed">Claimed</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="converted">Converted</SelectItem>
                <SelectItem value="lost">Lost</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Leads List */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All ({filteredLeads.length})</TabsTrigger>
              <TabsTrigger value="new">New ({filteredLeads.filter(l => l.status === 'new').length})</TabsTrigger>
              <TabsTrigger value="claimed">Claimed ({filteredLeads.filter(l => l.status === 'claimed').length})</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-3 mt-4">
              {filteredLeads.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No leads found matching your criteria
                </div>
              ) : (
                filteredLeads.map((lead) => {
                  const scoreInfo = getLeadScore(lead);
                  const StatusIcon = statusIcons[lead.status];
                  
                  return (
                    <Card 
                      key={lead.id} 
                      className="hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => setSelectedLead(lead)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-lg">{lead.name}</h3>
                              <Badge 
                                variant="secondary" 
                                className="capitalize"
                              >
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {lead.status}
                              </Badge>
                              {scoreInfo && (
                                <Badge className={scoreInfo.color}>
                                  {scoreInfo.label} Lead
                                </Badge>
                              )}
                              {(lead as any).verified && (
                                <Badge variant="outline" className="text-green-600 border-green-600">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                {lead.email}
                              </div>
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4" />
                                {lead.phone}
                              </div>
                              <div className="flex items-center gap-2">
                                <GraduationCap className="w-4 h-4" />
                                {lead.interestedIn}
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                {new Date(lead.createdAt).toLocaleDateString('en-IN')}
                              </div>
                              {lead.metadata?.city && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-4 h-4" />
                                  {lead.metadata.city}
                                </div>
                              )}
                            </div>

                            {lead.message && (
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {lead.message}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-col gap-2 ml-4">
                            {lead.status === 'new' && (
                              <Button size="sm" onClick={(e) => {
                                e.stopPropagation();
                                handleClaimLead(lead.id);
                              }}>
                                Claim Lead
                              </Button>
                            )}
                            {lead.status === 'claimed' && (
                              <Button size="sm" variant="outline" onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateLeadStatus(lead.id, 'contacted');
                              }}>
                                Mark Contacted
                              </Button>
                            )}
                            {lead.score && (
                              <div className="text-center">
                                <div className="text-2xl font-bold text-primary">{lead.score}</div>
                                <div className="text-xs text-muted-foreground">Score</div>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            <TabsContent value="new">
              {/* Same structure, filtered for new leads */}
            </TabsContent>

            <TabsContent value="claimed">
              {/* Same structure, filtered for claimed leads */}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Top Sources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Lead Sources</CardTitle>
            <CardDescription>Where your inquiries are coming from</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topSources.map((source, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${statusColors[source.source as keyof typeof statusColors] || 'bg-gray-500'}`} />
                    <span className="capitalize">{source.source}</span>
                  </div>
                  <Badge variant="secondary">{source.count} leads</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Courses</CardTitle>
            <CardDescription>Most inquired courses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topCourses.map((course, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span>{course.course}</span>
                  <Badge variant="secondary">{course.count} leads</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lead Details Panel */}
      {selectedLead && (
        <LeadDetailsPanel
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onStatusChange={(status) => handleUpdateLeadStatus(selectedLead.id, status)}
          onAddNote={async (note) => {
            // Note functionality can be implemented later
            console.log('Add note:', note);
          }}
        />
      )}
    </div>
  );
}
