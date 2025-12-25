import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Save, X, Edit2, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface InstitutionDetailsProps {
  institution: any;
  onUpdate: (updated: any) => void;
}

export function InstitutionDetails({ institution, onUpdate }: InstitutionDetailsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: institution.name || '',
    description: institution.description || '',
    category: institution.category || 'School',
    type: institution.type || 'Private',
    address: institution.location?.address || '',
    city: institution.location?.city || '',
    state: institution.location?.state || '',
    country: institution.location?.country || 'India',
    phone: institution.contact?.phone || '',
    email: institution.contact?.email || '',
    website: institution.contact?.website || '',
    feesMin: institution.fees?.min || '',
    feesMax: institution.fees?.max || '',
    currency: institution.fees?.currency || 'INR',
    establishedYear: institution.metadata?.establishedYear || '',
    affiliatedTo: institution.metadata?.affiliatedTo || '',
    mode: institution.metadata?.mode || 'Offline',
    hasHostel: institution.metadata?.hasHostel || false,
    ranking: institution.ranking || '',
    ielts: institution.testRequirements?.ielts || '',
    toefl: institution.testRequirements?.toefl || '',
    gre: institution.testRequirements?.gre || false,
    visaInfo: institution.visaInfo || '',
  });

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = {
        ...institution,
        name: formData.name,
        description: formData.description,
        category: formData.category,
        type: formData.type,
        location: {
          ...institution.location,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
        },
        contact: {
          ...institution.contact,
          phone: formData.phone,
          email: formData.email,
          website: formData.website,
        },
        fees: {
          ...institution.fees,
          min: parseInt(formData.feesMin) || 0,
          max: parseInt(formData.feesMax) || 0,
          currency: formData.currency,
        },
        ranking: formData.ranking ? parseInt(formData.ranking) : undefined,
        testRequirements: {
          ielts: formData.ielts,
          toefl: formData.toefl,
          gre: formData.gre,
        },
        visaInfo: formData.visaInfo,
        metadata: {
          ...institution.metadata,
          establishedYear: parseInt(formData.establishedYear) || undefined,
          affiliatedTo: formData.affiliatedTo,
          mode: formData.mode,
          hasHostel: formData.hasHostel,
        },
      };

      // Save to localStorage
      const institutions = JSON.parse(localStorage.getItem('user_institutions') || '[]');
      const index = institutions.findIndex((i: any) => i.id === institution.id);
      if (index >= 0) {
        institutions[index] = updated;
        localStorage.setItem('user_institutions', JSON.stringify(institutions));
      }

      onUpdate(updated);
      setIsEditing(false);
      toast.success('Institution details updated successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update institution');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: institution.name || '',
      description: institution.description || '',
      category: institution.category || 'School',
      type: institution.type || 'Private',
      address: institution.location?.address || '',
      city: institution.location?.city || '',
      state: institution.location?.state || '',
      country: institution.location?.country || 'India',
      phone: institution.contact?.phone || '',
      email: institution.contact?.email || '',
      website: institution.contact?.website || '',
      feesMin: institution.fees?.min || '',
      feesMax: institution.fees?.max || '',
      currency: institution.fees?.currency || 'INR',
      establishedYear: institution.metadata?.establishedYear || '',
      affiliatedTo: institution.metadata?.affiliatedTo || '',
      mode: institution.metadata?.mode || 'Offline',
      hasHostel: institution.metadata?.hasHostel || false,
      ranking: institution.ranking || '',
      ielts: institution.testRequirements?.ielts || '',
      toefl: institution.testRequirements?.toefl || '',
      gre: institution.testRequirements?.gre || false,
      visaInfo: institution.visaInfo || '',
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Logo & Banner */}
      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
          <CardDescription>Upload your institution logo and banner image</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Logo</Label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer">
                {institution.media?.logo ? (
                  <img src={institution.media.logo} alt="Logo" className="h-20 w-20 object-contain mx-auto mb-2" />
                ) : (
                  <Upload className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                )}
                <p className="text-sm text-muted-foreground">Click to upload logo</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Banner Image</Label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer">
                {institution.media?.banner ? (
                  <img src={institution.media.banner} alt="Banner" className="h-20 w-full object-cover mx-auto mb-2 rounded" />
                ) : (
                  <Upload className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                )}
                <p className="text-sm text-muted-foreground">Click to upload banner</p>
                <p className="text-xs text-muted-foreground mt-1">1920x600px recommended</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Core details about your institution</CardDescription>
            </div>
            {institution.isVerified && (
              <Badge className="bg-green-100 text-green-800 border-green-300">
                ✓ Verified
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {isEditing ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Institution Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter institution name"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(val) => handleInputChange('category', val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="School">School</SelectItem>
                      <SelectItem value="College">College</SelectItem>
                      <SelectItem value="University">University</SelectItem>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Foreign">Foreign</SelectItem>
                      <SelectItem value="Online">Online</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={(val) => handleInputChange('type', val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Public">Public</SelectItem>
                      <SelectItem value="Private">Private</SelectItem>
                      <SelectItem value="Deemed">Deemed</SelectItem>
                      <SelectItem value="International">International</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe your institution..."
                  className="min-h-[120px]"
                />
                <p className="text-xs text-muted-foreground">{formData.description.length}/500 characters</p>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="address">Full Address *</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Complete address with landmarks"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+91-1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="contact@institution.edu"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    type="url"
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    placeholder="https://example.edu"
                  />
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="feesMin">Min Fees ({formData.currency})</Label>
                  <Input
                    id="feesMin"
                    type="number"
                    value={formData.feesMin}
                    onChange={(e) => handleInputChange('feesMin', e.target.value)}
                    placeholder="50000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="feesMax">Max Fees ({formData.currency})</Label>
                  <Input
                    id="feesMax"
                    type="number"
                    value={formData.feesMax}
                    onChange={(e) => handleInputChange('feesMax', e.target.value)}
                    placeholder="200000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="establishedYear">Established Year</Label>
                  <Input
                    id="establishedYear"
                    type="number"
                    value={formData.establishedYear}
                    onChange={(e) => handleInputChange('establishedYear', e.target.value)}
                    placeholder="2000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="affiliatedTo">Affiliated To</Label>
                  <Input
                    id="affiliatedTo"
                    value={formData.affiliatedTo}
                    onChange={(e) => handleInputChange('affiliatedTo', e.target.value)}
                    placeholder="University name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mode">Mode</Label>
                  <Select value={formData.mode} onValueChange={(val) => handleInputChange('mode', val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Online">Online</SelectItem>
                      <SelectItem value="Offline">Offline</SelectItem>
                      <SelectItem value="Both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {formData.category === 'Foreign' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-2">
                  <Separator />
                  <h3 className="font-bold text-primary">Foreign University Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="ranking">Global Ranking</Label>
                      <Input
                        id="ranking"
                        type="number"
                        value={formData.ranking}
                        onChange={(e) => handleInputChange('ranking', e.target.value)}
                        placeholder="e.g. 25"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="visaInfo">Visa Information Summary</Label>
                      <Input
                        id="visaInfo"
                        value={formData.visaInfo}
                        onChange={(e) => handleInputChange('visaInfo', e.target.value)}
                        placeholder="e.g. F-1 Student Visa Required"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="ielts">Min. IELTS Band</Label>
                      <Input
                        id="ielts"
                        value={formData.ielts}
                        onChange={(e) => handleInputChange('ielts', e.target.value)}
                        placeholder="e.g. 6.5"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="toefl">Min. TOEFL Score</Label>
                      <Input
                        id="toefl"
                        value={formData.toefl}
                        onChange={(e) => handleInputChange('toefl', e.target.value)}
                        placeholder="e.g. 90"
                      />
                    </div>
                    <div className="flex items-center space-x-2 pt-8">
                      <input
                        type="checkbox"
                        id="gre"
                        checked={formData.gre}
                        onChange={(e) => handleInputChange('gre', e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <Label htmlFor="gre">GRE/GMAT Required</Label>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe your institution..."
                  className="min-h-[120px]"
                />
                <p className="text-xs text-muted-foreground">{formData.description.length}/500 characters</p>
              </div>

              <Separator />

              <div>
                <Label className="text-muted-foreground">Location</Label>
                <p className="text-sm mt-1">
                  {institution.location?.address}<br />
                  {institution.location?.city}, {institution.location?.state} - {institution.location?.country}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Institution Name</Label>
                <p className="text-lg font-medium mt-1">{institution.name}</p>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Category</Label>
                  <p className="text-sm mt-1">{institution.category}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Type</Label>
                  <p className="text-sm mt-1">{institution.type}</p>
                </div>
              </div>
              <Separator />
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p className="text-sm text-muted-foreground mt-1">{institution.description || 'Not set'}</p>
              </div>
              <Separator />
              <div>
                <Label className="text-muted-foreground">Location</Label>
                <p className="text-sm mt-1">
                  {institution.location?.address}<br />
                  {institution.location?.city}, {institution.location?.state} - {institution.location?.country}
                </p>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex gap-2">
          {isEditing ? (
            <>
              <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                {isSaving ? 'Saving...' : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={handleCancel} className="gap-2">
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setIsEditing(true)} className="gap-2">
              <Edit2 className="h-4 w-4" />
              Edit Details
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
