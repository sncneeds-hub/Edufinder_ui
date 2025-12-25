import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Loader2, GraduationCap } from 'lucide-react';
import { SEO } from '@/components/SEO';

export function VerifyEmailPage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [searchParams] = useSearchParams();
  const { verifyEmail } = useAuth();
  const token = searchParams.get('token');

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setStatus('error');
        setMessage('No verification token provided.');
        return;
      }

      try {
        await verifyEmail(token);
        setStatus('success');
        setMessage('Your email has been verified successfully!');
      } catch (error: any) {
        setStatus('error');
        setMessage(error.message || 'Verification failed. The link may have expired.');
      }
    };

    verify();
  }, [token, verifyEmail]);

  return (
    <>
      <SEO 
        title="Verify Email - EduFinder India"
        description="Verify your email address for your EduFinder India account."
      />
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <div className="bg-primary rounded-lg p-2">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
            </Link>
            <h1 className="text-3xl font-heading font-bold mb-2">Email Verification</h1>
          </div>

          <Card>
            <CardHeader className="text-center">
              {status === 'loading' && (
                <div className="flex justify-center mb-4">
                  <Loader2 className="h-12 w-12 text-primary animate-spin" />
                </div>
              )}
              {status === 'success' && (
                <div className="flex justify-center mb-4">
                  <CheckCircle2 className="h-12 w-12 text-green-500" />
                </div>
              )}
              {status === 'error' && (
                <div className="flex justify-center mb-4">
                  <XCircle className="h-12 w-12 text-destructive" />
                </div>
              )}
              <CardTitle>
                {status === 'loading' ? 'Verifying your email...' : status === 'success' ? 'Verified!' : 'Verification Failed'}
              </CardTitle>
              <CardDescription>{message}</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              {status !== 'loading' && (
                <Button asChild className="w-full">
                  <Link to="/auth/login">
                    {status === 'success' ? 'Sign In Now' : 'Back to Login'}
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
