import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, CheckCircle2, XCircle, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { institutionAPI } from "@/lib/api-client";
import { SEO } from "@/components/SEO";

export function VerifyInstitutionPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState("");
  
  const id = searchParams.get("id");

  useEffect(() => {
    if (!id) {
      setStatus('error');
      setMessage("Invalid verification link.");
      return;
    }

    const verify = async () => {
      try {
        // 1. Get institution details
        const response = await institutionAPI.getById(id);
        
        if (!response.success || !response.data) {
          throw new Error("Institution not found");
        }

        const institution = response.data;

        if (institution.email_verified === "1") {
          setStatus('success');
          setMessage("Email already verified. Your institution is being reviewed.");
          return;
        }

        // 2. Mark email as verified
        // Also implement "Automatic Approval Workflow"
        // Logic: If it's a "University" or "Public" type, approve automatically if email is verified
        let newStatus = 'pending';
        let isVerified = '0';
        
        if (institution.category === 'University' || institution.type === 'Public') {
          newStatus = 'approved';
          isVerified = '1';
        }

        await institutionAPI.update(id, {
          email_verified: "1",
          status: newStatus,
          is_verified: isVerified,
          updated_at: new Date().toISOString()
        });

        setStatus('success');
        setMessage(newStatus === 'approved' 
          ? "Verification successful! Your institution has been automatically approved and is now live." 
          : "Email verified successfully! Our team will now review your documents for final approval."
        );
        
        toast.success("Verification successful!");
      } catch (error) {
        console.error("Verification error:", error);
        setStatus('error');
        setMessage("Verification failed. The link may be expired or invalid.");
      }
    };

    verify();
  }, [id]);

  return (
    <>
      <SEO title="Verify Institution - EduFinder India" />
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <div className="bg-primary rounded-lg p-2">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
            <span className="text-2xl font-heading font-bold">EduFinder India</span>
          </Link>

          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>Email Verification</CardTitle>
              <CardDescription>
                {status === 'loading' && "Processing your verification..."}
                {status === 'success' && "Verification Complete"}
                {status === 'error' && "Verification Failed"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pb-8">
              {status === 'loading' && (
                <div className="flex flex-col items-center py-8">
                  <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                  <p className="text-muted-foreground">Please wait a moment...</p>
                </div>
              )}

              {status === 'success' && (
                <div className="flex flex-col items-center py-4 space-y-4">
                  <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="h-12 w-12 text-green-600" />
                  </div>
                  <p className="text-center font-medium">{message}</p>
                  <Button asChild className="w-full mt-4">
                    <Link to="/user/dashboard">Go to Dashboard</Link>
                  </Button>
                </div>
              )}

              {status === 'error' && (
                <div className="flex flex-col items-center py-4 space-y-4">
                  <div className="h-20 w-20 bg-red-100 rounded-full flex items-center justify-center">
                    <XCircle className="h-12 w-12 text-red-600" />
                  </div>
                  <p className="text-center font-medium text-red-600">{message}</p>
                  <Button asChild variant="outline" className="w-full mt-4">
                    <Link to="/contact">Contact Support</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
