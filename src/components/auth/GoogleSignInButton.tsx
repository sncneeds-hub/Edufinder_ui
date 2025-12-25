import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { toast } from 'sonner';

interface GoogleSignInButtonProps {
  onSuccess: (credential: string) => Promise<void>;
  buttonText?: string;
}

export function GoogleSignInButton({ 
  onSuccess,
  buttonText = 'Continue with Google' 
}: GoogleSignInButtonProps) {
  
  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    try {
      if (credentialResponse.credential) {
        await onSuccess(credentialResponse.credential);
      } else {
        throw new Error('No credential received from Google');
      }
    } catch (error) {
      console.error('Google authentication error:', error);
      toast.error('Failed to authenticate with Google');
    }
  };

  const handleError = () => {
    console.error('Google login failed');
    toast.error('Failed to login with Google');
  };

  return (
    <div className="w-full">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        text="continue_with"
        width="100%"
        theme="outline"
        size="large"
      />
    </div>
  );
}
