import { useState, useEffect } from 'react';
import { 
  getAllSubscriptionRequests, 
  processSubscriptionRequest, 
  SubscriptionRequest 
} from '@/lib/subscription-service';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, 
  CheckCircle, 
  XCircle, 
  ExternalLink, 
  Search,
  Building2,
  User,
  Clock,
  Banknote
} from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function AdminSubscriptionRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const { toast } = useToast();

  const loadRequests = async () => {
    setLoading(true);
    const data = await getAllSubscriptionRequests();
    setRequests(data);
    setLoading(false);
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleProcess = async (status: 'approved' | 'rejected') => {
    if (!selectedRequest) return;
    
    setProcessing(true);
    const success = await processSubscriptionRequest(selectedRequest.id, status, adminNotes);
    
    if (success) {
      toast({
        title: `Request ${status}`,
        description: `Subscription request has been ${status} successfully.`,
      });
      setDialogOpen(false);
      loadRequests();
    } else {
      toast({
        title: "Error",
        description: "Failed to process request. Please try again.",
        variant: "destructive",
      });
    }
    setProcessing(false);
  };

  const filteredRequests = requests.filter(req => 
    req.institutionId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.userId?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.paymentReference?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container py-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Subscription Requests</h1>
          <p className="text-muted-foreground">Manage manual subscription upgrade requests</p>
        </div>
        <Button onClick={loadRequests} variant="outline" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by institution, email or ref..." 
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Loading requests...</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-muted-foreground">No subscription requests found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Institution</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Ref</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((req) => (
                  <TableRow key={req.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {req.institutionId?.logo && (
                          <img src={req.institutionId.logo} alt="" className="w-6 h-6 rounded border" />
                        )}
                        {req.institutionId?.name || 'Unknown'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{req.userId?.name}</div>
                        <div className="text-xs text-muted-foreground">{req.userId?.email}</div>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">
                      <Badge variant="outline">{req.plan}</Badge>
                      <div className="text-[10px] text-muted-foreground">{req.billingPeriod}</div>
                    </TableCell>
                    <TableCell>₹{req.amount.toLocaleString('en-IN')}</TableCell>
                    <TableCell className="max-w-[120px] truncate text-xs font-mono" title={req.paymentReference}>
                      {req.paymentReference || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        req.status === 'approved' ? 'default' :
                        req.status === 'rejected' ? 'destructive' :
                        'secondary'
                      }>
                        {req.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {req.status === 'pending' ? (
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => {
                            setSelectedRequest(req);
                            setAdminNotes('');
                            setDialogOpen(true);
                          }}
                        >
                          Process
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">Processed</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedRequest && (
            <>
              <DialogHeader>
                <DialogTitle>Process Subscription Request</DialogTitle>
                <DialogDescription>
                  Review the payment details and approve or reject the upgrade.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Institution</Label>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <Building2 className="w-3 h-3" />
                      {selectedRequest.institutionId?.name}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">User</Label>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <User className="w-3 h-3" />
                      {selectedRequest.userId?.email}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Requested Plan</Label>
                    <div className="text-sm font-medium flex items-center gap-2">
                      <Sparkles className="w-3 h-3" />
                      {selectedRequest.plan.toUpperCase()} ({selectedRequest.billingPeriod})
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Amount Paid</Label>
                    <div className="text-sm font-medium flex items-center gap-2 text-primary">
                      <Banknote className="w-3 h-3" />
                      ₹{selectedRequest.amount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Payment Reference</Label>
                  <div className="p-2 bg-muted rounded font-mono text-sm">
                    {selectedRequest.paymentReference}
                  </div>
                </div>

                {selectedRequest.notes && (
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">User Notes</Label>
                    <div className="text-sm italic">"{selectedRequest.notes}"</div>
                  </div>
                ) }

                <div className="space-y-2">
                  <Label htmlFor="adminNotes">Admin Notes / Rejection Reason</Label>
                  <Textarea 
                    id="adminNotes" 
                    placeholder="Enter notes for the user (visible if rejected)"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                  />
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button 
                  variant="destructive" 
                  onClick={() => handleProcess('rejected')}
                  disabled={processing}
                  className="sm:mr-auto"
                >
                  {processing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
                  Reject Request
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={processing}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={() => handleProcess('approved')}
                    disabled={processing}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {processing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                    Approve Upgrade
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Sparkles(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
