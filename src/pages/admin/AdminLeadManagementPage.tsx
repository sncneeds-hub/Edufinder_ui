import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LeadManagement } from '@/components/monetization/LeadManagement';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AdminLeadManagementPage() {
  const { user } = useAuth();
  const [institutionId, setInstitutionId] = useState<string | null>(null);

  useEffect(() => {
    // In a real app, you would fetch the institution ID based on the logged-in user
    // For now, we'll use a placeholder or get it from user metadata
    if (user) {
      // Assuming user has institution metadata
      const instId = (user as any).institutionId || 'demo-institution';
      setInstitutionId(instId);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container py-20">
        <Card>
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to access the lead management dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/auth/login">Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!institutionId) {
    return (
      <div className="container py-20">
        <Card>
          <CardHeader>
            <CardTitle>No Institution Found</CardTitle>
            <CardDescription>
              You need to be associated with an institution to access this dashboard.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b bg-white">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/institution-admin">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-2">
                  <Users className="h-8 w-8 text-primary" />
                  Lead Management
                </h1>
                <p className="text-muted-foreground mt-1">
                  Track and manage student inquiries for your institution
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <LeadManagement institutionId={institutionId} userId={user.id} />
      </div>
    </div>
  );
}
