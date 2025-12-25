import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mail, Bell, TrendingUp, ShoppingBag, Megaphone, Shield, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

interface EmailPreferences {
  email: string;
  preferences: {
    leadNotifications: boolean;
    subscriptionNotifications: boolean;
    analyticsReports: boolean;
    marketingEmails: boolean;
    productUpdates: boolean;
    securityAlerts: boolean;
  };
  frequency: {
    analyticsReports: 'daily' | 'weekly' | 'monthly' | 'never';
    leadDigest: 'instant' | 'daily' | 'weekly' | 'never';
  };
  unsubscribedAt?: string;
}

export default function EmailPreferencesPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const emailParam = searchParams.get('email');

  const [email, setEmail] = useState(emailParam || '');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preferences, setPreferences] = useState<EmailPreferences | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (token && email) {
      loadPreferences();
    }
  }, [token, email]);

  const loadPreferences = async () => {
    if (!email) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/emails/preferences/${encodeURIComponent(email)}?token=${token}`,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load preferences');
      }

      setPreferences(data.data);
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to load preferences');
    } finally {
      setLoading(false);
    }
  };

  const handlePreferenceChange = (key: keyof EmailPreferences['preferences'], value: boolean) => {
    if (!preferences) return;

    setPreferences({
      ...preferences,
      preferences: {
        ...preferences.preferences,
        [key]: value
      }
    });
  };

  const handleFrequencyChange = (key: keyof EmailPreferences['frequency'], value: string) => {
    if (!preferences) return;

    setPreferences({
      ...preferences,
      frequency: {
        ...preferences.frequency,
        [key]: value
      }
    });
  };

  const savePreferences = async () => {
    if (!preferences || !email || !token) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(
        `/api/emails/preferences/${encodeURIComponent(email)}?token=${token}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            preferences: preferences.preferences,
            frequency: preferences.frequency
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save preferences');
      }

      setSuccess('Preferences saved successfully!');
      toast.success('Preferences updated');
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const unsubscribeAll = async () => {
    if (!email || !token) return;

    if (!confirm('Are you sure you want to unsubscribe from all emails?')) {
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch('/api/emails/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, token })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to unsubscribe');
      }

      setSuccess('Successfully unsubscribed from all emails');
      toast.success('Unsubscribed successfully');
      
      // Reload preferences
      await loadPreferences();
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to unsubscribe');
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return (
      <div className="container max-w-2xl mx-auto py-12 px-4">
        <Card>
          <CardHeader>
            <CardTitle>Email Preferences</CardTitle>
            <CardDescription>
              You need a valid token to access email preferences. Please use the link from your email.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container max-w-2xl mx-auto py-12 px-4">
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
            <CardDescription>Please wait while we load your preferences.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-6 w-6" />
            Email Preferences
          </CardTitle>
          <CardDescription>
            Manage your email notifications and communication preferences
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          {preferences?.unsubscribedAt && (
            <Alert>
              <AlertDescription>
                You unsubscribed from all emails on{' '}
                {new Date(preferences.unsubscribedAt).toLocaleDateString()}
              </AlertDescription>
            </Alert>
          )}

          {preferences && !preferences.unsubscribedAt && (
            <>
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Email Types</h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Bell className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <Label htmlFor="leadNotifications">Lead Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Receive alerts when new leads are received
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="leadNotifications"
                      checked={preferences.preferences.leadNotifications}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange('leadNotifications', checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <Label htmlFor="subscriptionNotifications">Subscription Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Updates about your subscription and payments
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="subscriptionNotifications"
                      checked={preferences.preferences.subscriptionNotifications}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange('subscriptionNotifications', checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <Label htmlFor="analyticsReports">Analytics Reports</Label>
                        <p className="text-sm text-muted-foreground">
                          Monthly performance and insights reports
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="analyticsReports"
                      checked={preferences.preferences.analyticsReports}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange('analyticsReports', checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Megaphone className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <Label htmlFor="marketingEmails">Marketing Emails</Label>
                        <p className="text-sm text-muted-foreground">
                          Tips, best practices, and success stories
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="marketingEmails"
                      checked={preferences.preferences.marketingEmails}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange('marketingEmails', checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <Label htmlFor="productUpdates">Product Updates</Label>
                        <p className="text-sm text-muted-foreground">
                          New features and product announcements
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="productUpdates"
                      checked={preferences.preferences.productUpdates}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange('productUpdates', checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <Label htmlFor="securityAlerts">Security Alerts</Label>
                        <p className="text-sm text-muted-foreground">
                          Important account security notifications
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="securityAlerts"
                      checked={preferences.preferences.securityAlerts}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange('securityAlerts', checked)
                      }
                      disabled
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className="text-lg font-semibold">Email Frequency</h3>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="analyticsFrequency">Analytics Reports Frequency</Label>
                    <Select
                      value={preferences.frequency.analyticsReports}
                      onValueChange={(value) =>
                        handleFrequencyChange('analyticsReports', value)
                      }
                    >
                      <SelectTrigger id="analyticsFrequency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="never">Never</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="leadDigestFrequency">Lead Digest Frequency</Label>
                    <Select
                      value={preferences.frequency.leadDigest}
                      onValueChange={(value) =>
                        handleFrequencyChange('leadDigest', value)
                      }
                    >
                      <SelectTrigger id="leadDigestFrequency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="instant">Instant</SelectItem>
                        <SelectItem value="daily">Daily Digest</SelectItem>
                        <SelectItem value="weekly">Weekly Digest</SelectItem>
                        <SelectItem value="never">Never</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button onClick={savePreferences} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Preferences'}
                </Button>
                <Button
                  variant="destructive"
                  onClick={unsubscribeAll}
                  disabled={saving}
                >
                  Unsubscribe from All
                </Button>
              </div>
            </>
          )}

          {preferences?.unsubscribedAt && (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                You are currently unsubscribed from all emails.
              </p>
              <Button onClick={loadPreferences} variant="outline">
                Refresh
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
