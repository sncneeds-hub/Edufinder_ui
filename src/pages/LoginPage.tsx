import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { GraduationCap, Mail, Lock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { SEO } from '@/components/SEO';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { validateForm, validationRuleSets, ValidationErrors } from '@/lib/form-validator';
import { ERROR_MESSAGES, logError } from '@/lib/error-handler';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';
  const { login, googleAuth } = useAuth();

  const validateLoginForm = (): boolean => {
    const rules = validationRuleSets.loginForm();
    const errors = validateForm({ email, password }, rules);
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setValidationErrors({});

    // Validate form
    if (!validateLoginForm()) {
      toast.error('Please correct the errors below.');
      return;
    }

    setIsLoading(true);

    try {
      await login(email, password);
      toast.success('Welcome back! Redirecting...');
      navigate(redirectTo);
    } catch (error: any) {
      logError(error, 'LoginPage - Email Login');
      
      // Handle specific error messages
      const errorMessage = error?.message || error?.error?.message;
      
      if (errorMessage?.includes('401') || errorMessage?.includes('Unauthorized')) {
        setFormError(ERROR_MESSAGES.INVALID_CREDENTIALS);
      } else if (errorMessage?.includes('not found')) {
        setFormError(ERROR_MESSAGES.ACCOUNT_NOT_FOUND);
      } else if (errorMessage?.includes('not verified')) {
        setFormError(ERROR_MESSAGES.EMAIL_NOT_VERIFIED);
      } else {
        setFormError(errorMessage || ERROR_MESSAGES.UNKNOWN_ERROR);
      }
      
      toast.error(formError || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential: string) => {
    setFormError(null);
    setIsLoading(true);
    try {
      await googleAuth(credential);
      toast.success('Welcome back! Redirecting...');
      navigate(redirectTo);
    } catch (error: any) {
      logError(error, 'LoginPage - Google Login');
      
      const errorMessage = error?.message || error?.error?.message;
      setFormError(errorMessage || 'Failed to login with Google. Please try again.');
      toast.error(formError || 'Google login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SEO
        title="Login - EduFinder India"
        description="Login to your EduFinder India account to access saved institutions, reviews, and personalized recommendations."
      />
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <div className="bg-primary rounded-lg p-2">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
            </Link>
            <h1 className="text-3xl font-heading font-bold mb-2">Welcome back</h1>
            <p className="text-muted-foreground">Sign in to your EduFinder India account</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Login</CardTitle>
              <CardDescription>Enter your credentials to access your account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {formError && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{formError}</AlertDescription>
                </Alert>
              )}
              
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className={validationErrors.email ? 'text-red-600' : ''}>
                    Email {validationErrors.email && '*'}
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (validationErrors.email) {
                          setValidationErrors({ ...validationErrors, email: '' });
                        }
                      }}
                      className={`pl-10 ${validationErrors.email ? 'border-red-500 focus:border-red-500' : ''}`}
                      required
                    />
                  </div>
                  {validationErrors.email && (
                    <p className="text-sm text-red-600">{validationErrors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className={validationErrors.password ? 'text-red-600' : ''}>
                      Password {validationErrors.password && '*'}
                    </Label>
                    <Link to="/auth/reset-password" className="text-sm text-primary hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (validationErrors.password) {
                          setValidationErrors({ ...validationErrors, password: '' });
                        }
                      }}
                      className={`pl-10 ${validationErrors.password ? 'border-red-500 focus:border-red-500' : ''}`}
                      required
                    />
                  </div>
                  {validationErrors.password && (
                    <p className="text-sm text-red-600">{validationErrors.password}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Signing in...' : 'Sign in with Email'}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                </div>
              </div>

              <GoogleSignInButton 
                onSuccess={handleGoogleSuccess}
                buttonText="Sign in with Google"
              />
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/auth/signup" className="text-primary font-medium hover:underline">
                  Sign up
                </Link>
              </p>
            </CardFooter>
          </Card>

          <p className="text-xs text-center text-muted-foreground mt-6">
            By signing in, you agree to our{' '}
            <Link to="/terms" className="underline">Terms of Service</Link>{' '}
            and{' '}
            <Link to="/privacy" className="underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </>
  );
}
