import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Mail,
  Search,
  Filter,
  Download,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Send
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface EmailLog {
  _id: string;
  recipient: string;
  subject: string;
  template: string;
  status: 'pending' | 'sent' | 'failed' | 'bounced';
  attemptCount: number;
  errorMessage?: string;
  sentAt?: string;
  createdAt: string;
  institutionId?: { name: string };
  userId?: { name: string; email: string };
}

interface EmailStats {
  summary: {
    total: number;
    sent: number;
    failed: number;
    pending: number;
    successRate: string;
  };
  byTemplate: Array<{ _id: string; count: number }>;
  recentLogs: EmailLog[];
}

export default function EmailLogsViewer() {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [stats, setStats] = useState<EmailStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [templateFilter, setTemplateFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadLogs();
    loadStats();
  }, [page, statusFilter, templateFilter]);

  const loadLogs = async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      });

      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (templateFilter !== 'all') params.append('template', templateFilter);
      if (searchTerm) params.append('recipient', searchTerm);

      const response = await fetch(`/api/emails/logs?${params}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setLogs(data.data);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Error loading logs:', error);
      toast.error('Failed to load email logs');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await fetch('/api/emails/stats', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSearch = () => {
    setPage(1);
    loadLogs();
  };

  const retryFailedEmails = async () => {
    if (!confirm('Retry all failed emails?')) return;

    setRetrying(true);
    try {
      const response = await fetch('/api/emails/retry-failed', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`Retried ${data.retriedCount} emails`);
        loadLogs();
        loadStats();
      } else {
        toast.error('Failed to retry emails');
      }
    } catch (error) {
      console.error('Error retrying emails:', error);
      toast.error('Failed to retry emails');
    } finally {
      setRetrying(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      sent: { variant: 'default', icon: CheckCircle2, color: 'text-green-600' },
      failed: { variant: 'destructive', icon: XCircle, color: 'text-red-600' },
      pending: { variant: 'secondary', icon: Clock, color: 'text-yellow-600' },
      bounced: { variant: 'outline', icon: XCircle, color: 'text-orange-600' }
    };

    const config = variants[status] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className={`h-3 w-3 ${config.color}`} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const exportLogs = () => {
    const csv = [
      ['Date', 'Recipient', 'Subject', 'Template', 'Status', 'Attempts', 'Error'].join(','),
      ...logs.map(log =>
        [
          format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm'),
          log.recipient,
          `"${log.subject}"`,
          log.template,
          log.status,
          log.attemptCount,
          log.errorMessage ? `"${log.errorMessage}"` : ''
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `email-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Emails</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.summary.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sent</CardTitle>
              <Send className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.summary.sent}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Failed</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.summary.failed}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.summary.pending}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.summary.successRate}%</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters & Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Email Logs</CardTitle>
          <CardDescription>View and manage all email notifications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex-1 min-w-[200px]">
              <div className="flex gap-2">
                <Input
                  placeholder="Search by recipient email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch} size="icon">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="bounced">Bounced</SelectItem>
              </SelectContent>
            </Select>

            <Select value={templateFilter} onValueChange={setTemplateFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Templates</SelectItem>
                <SelectItem value="lead_received">Lead Received</SelectItem>
                <SelectItem value="lead_claimed">Lead Claimed</SelectItem>
                <SelectItem value="subscription_confirmation">Subscription</SelectItem>
                <SelectItem value="monthly_analytics">Analytics</SelectItem>
                <SelectItem value="password_reset">Password Reset</SelectItem>
                <SelectItem value="email_verification">Verification</SelectItem>
                <SelectItem value="contact_form_response">Contact Response</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={loadLogs} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>

            <Button onClick={exportLogs} variant="outline" size="icon">
              <Download className="h-4 w-4" />
            </Button>

            {stats && stats.summary.failed > 0 && (
              <Button onClick={retryFailedEmails} disabled={retrying}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry Failed ({stats.summary.failed})
              </Button>
            )}
          </div>

          {/* Logs Table */}
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Template</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Attempts</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No email logs found
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log._id}>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(log.createdAt), 'MMM dd, HH:mm')}
                      </TableCell>
                      <TableCell className="font-medium">{log.recipient}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{log.subject}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.template.replace(/_/g, ' ')}</Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(log.status)}</TableCell>
                      <TableCell>
                        {log.attemptCount > 0 && (
                          <Badge variant="secondary">{log.attemptCount}</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {log.errorMessage && (
                          <Alert className="mt-2">
                            <AlertDescription className="text-xs">
                              {log.errorMessage}
                            </AlertDescription>
                          </Alert>
                        )}
                        {log.sentAt && (
                          <span className="text-xs text-muted-foreground">
                            Sent: {format(new Date(log.sentAt), 'MMM dd, HH:mm')}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  variant="outline"
                  size="sm"
                >
                  Previous
                </Button>
                <Button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  variant="outline"
                  size="sm"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Template Distribution */}
      {stats && stats.byTemplate.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Email Distribution by Template</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.byTemplate.map((item) => (
                <div key={item._id} className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {item._id.replace(/_/g, ' ').toUpperCase()}
                  </span>
                  <Badge>{item.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
