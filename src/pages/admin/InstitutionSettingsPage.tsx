import { useState } from 'react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toggle } from '@/components/ui/toggle';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Bell, Lock, Users, CreditCard, Zap, AlertCircle, CheckCircle2,
  Mail, Phone, Globe, Save, ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function InstitutionSettingsPage() {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  // Form states
  const [settings, setSettings] = useState({
    // General
    institutionName: 'Example University',
    email: 'admin@example.edu',
    phone: '+91-1234567890',
    website: 'https://example.edu',
    
    // Notifications
    emailNotifications: true,
    newLeadEmails: true,
    weeklyReports: true,
    promotionalEmails: false,
    
    // Lead Management
    autoClaimLeads: false,
    leadNotificationDelay: '0',
    requireEmailVerification: true,
    
    // Privacy
    publicProfile: true,
    showPhoneNumber: true,
    showEmail: true,
  });

  const handleSave = async (section: string) => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success(`${section} settings saved successfully`);
    } catch (error) {
      toast.error(`Failed to save ${section} settings`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold font-heading">Settings</h1>
            <p className="text-muted-foreground">Manage your institution preferences</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border p-1 h-auto grid grid-cols-2 md:grid-cols-4 gap-1 rounded-xl w-full">
            <TabsTrigger value="general" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2">
              <Globe className="h-4 w-4 mr-2" />
              General
            </TabsTrigger>
            <TabsTrigger value="notifications" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="leads" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2">
              <Users className="h-4 w-4 mr-2" />
              Lead Management
            </TabsTrigger>
            <TabsTrigger value="privacy" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2">
              <Lock className="h-4 w-4 mr-2" />
              Privacy
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Institution Information</CardTitle>
                <CardDescription>Update your institution details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="inst-name">Institution Name</Label>
                  <Input
                    id="inst-name"
                    value={settings.institutionName}
                    onChange={(e) => setSettings({...settings, institutionName: e.target.value})}
                    placeholder="Your institution name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="inst-email">Email Address</Label>
                    <Input
                      id="inst-email"
                      type="email"
                      value={settings.email}
                      onChange={(e) => setSettings({...settings, email: e.target.value})}
                      placeholder="admin@institution.edu"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inst-phone">Phone Number</Label>
                    <Input
                      id="inst-phone"
                      value={settings.phone}
                      onChange={(e) => setSettings({...settings, phone: e.target.value})}
                      placeholder="+91-1234567890"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="inst-website">Website</Label>
                  <Input
                    id="inst-website"
                    value={settings.website}
                    onChange={(e) => setSettings({...settings, website: e.target.value})}
                    placeholder="https://example.edu"
                  />
                </div>

                <Button onClick={() => handleSave('General')} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Email Notifications</CardTitle>
                <CardDescription>Choose what notifications you want to receive</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">All Email Notifications</p>
                      <p className="text-sm text-muted-foreground">Control all email notifications at once</p>
                    </div>
                    <Toggle
                      pressed={settings.emailNotifications}
                      onPressedChange={(val) => setSettings({...settings, emailNotifications: val})}
                      className="data-[state=on]:bg-primary"
                    >
                      {settings.emailNotifications ? '✓' : '○'}
                    </Toggle>
                  </div>

                  <div className="ml-4 space-y-3 border-l-2 border-muted pl-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">New Lead Alerts</p>
                        <p className="text-xs text-muted-foreground">Instant notification when you receive a lead</p>
                      </div>
                      <Toggle
                        pressed={settings.newLeadEmails}
                        onPressedChange={(val) => setSettings({...settings, newLeadEmails: val})}
                        disabled={!settings.emailNotifications}
                      >
                        {settings.newLeadEmails ? '✓' : '○'}
                      </Toggle>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Weekly Reports</p>
                        <p className="text-xs text-muted-foreground">Summary of your institution's performance</p>
                      </div>
                      <Toggle
                        pressed={settings.weeklyReports}
                        onPressedChange={(val) => setSettings({...settings, weeklyReports: val})}
                        disabled={!settings.emailNotifications}
                      >
                        {settings.weeklyReports ? '✓' : '○'}
                      </Toggle>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Promotional Emails</p>
                        <p className="text-xs text-muted-foreground">Updates about new features and offers</p>
                      </div>
                      <Toggle
                        pressed={settings.promotionalEmails}
                        onPressedChange={(val) => setSettings({...settings, promotionalEmails: val})}
                        disabled={!settings.emailNotifications}
                      >
                        {settings.promotionalEmails ? '✓' : '○'}
                      </Toggle>
                    </div>
                  </div>
                </div>

                <Button onClick={() => handleSave('Notifications')} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Lead Management Settings */}
          <TabsContent value="leads" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Lead Management</CardTitle>
                <CardDescription>Configure how leads are handled</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Auto-Claim Leads</p>
                      <p className="text-sm text-muted-foreground">
                        Automatically claim new leads without the 48-hour window
                      </p>
                    </div>
                    <Toggle
                      pressed={settings.autoClaimLeads}
                      onPressedChange={(val) => setSettings({...settings, autoClaimLeads: val})}
                      className="data-[state=on]:bg-primary"
                    >
                      {settings.autoClaimLeads ? '✓' : '○'}
                    </Toggle>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Email Verification Required</p>
                      <p className="text-sm text-muted-foreground">
                        Only count leads from verified email addresses
                      </p>
                    </div>
                    <Toggle
                      pressed={settings.requireEmailVerification}
                      onPressedChange={(val) => setSettings({...settings, requireEmailVerification: val})}
                      className="data-[state=on]:bg-primary"
                    >
                      {settings.requireEmailVerification ? '✓' : '○'}
                    </Toggle>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lead-delay">Lead Notification Delay</Label>
                  <Select
                    value={settings.leadNotificationDelay}
                    onValueChange={(val) => setSettings({...settings, leadNotificationDelay: val})}
                  >
                    <SelectTrigger id="lead-delay">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Immediate (recommended)</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="240">4 hours</SelectItem>
                      <SelectItem value="1440">24 hours (batch)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    How quickly you'll be notified about new leads
                  </p>
                </div>

                <Button onClick={() => handleSave('Lead Management')} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Settings */}
          <TabsContent value="privacy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Visibility</CardTitle>
                <CardDescription>Control what information is visible in your public profile</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Public Profile</p>
                      <p className="text-sm text-muted-foreground">
                        Allow your institution to appear in search results
                      </p>
                    </div>
                    <Toggle
                      pressed={settings.publicProfile}
                      onPressedChange={(val) => setSettings({...settings, publicProfile: val})}
                      className="data-[state=on]:bg-primary"
                    >
                      {settings.publicProfile ? '✓' : '○'}
                    </Toggle>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Show Phone Number</p>
                      <p className="text-sm text-muted-foreground">
                        Display phone number on your profile page
                      </p>
                    </div>
                    <Toggle
                      pressed={settings.showPhoneNumber}
                      onPressedChange={(val) => setSettings({...settings, showPhoneNumber: val})}
                      className="data-[state=on]:bg-primary"
                      disabled={!settings.publicProfile}
                    >
                      {settings.showPhoneNumber ? '✓' : '○'}
                    </Toggle>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Show Email Address</p>
                      <p className="text-sm text-muted-foreground">
                        Display email address on your profile page
                      </p>
                    </div>
                    <Toggle
                      pressed={settings.showEmail}
                      onPressedChange={(val) => setSettings({...settings, showEmail: val})}
                      className="data-[state=on]:bg-primary"
                      disabled={!settings.publicProfile}
                    >
                      {settings.showEmail ? '✓' : '○'}
                    </Toggle>
                  </div>
                </div>

                <Button onClick={() => handleSave('Privacy')} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-600">Danger Zone</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="destructive" className="w-full">
                  Deactivate Institution Account
                </Button>
                <p className="text-xs text-muted-foreground">
                  This action cannot be undone. Your profile and all associated data will be permanently deleted.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
