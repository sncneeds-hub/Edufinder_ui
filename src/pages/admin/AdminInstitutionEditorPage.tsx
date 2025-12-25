import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Building2, 
  MapPin, 
  BookOpen, 
  Image as ImageIcon, 
  Save, 
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Globe,
  Phone,
  Mail,
  Plus
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { institutionAPI } from "@/lib/api-client";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export function AdminInstitutionEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    type: "",
    description: "",
    address: "",
    city: "",
    state: "",
    country: "India",
    courses: [] as string[],
    feesMin: 0,
    feesMax: 0,
    feesCurrency: "INR",
    feesPeriod: "Yearly",
    facilities: [] as string[],
    logo: "",
    image: "",
    status: "draft" as any,
    verified: false,
    phone: "",
    email: "",
    website: "",
    accreditation: [] as string[]
  });

  const facilityOptions = [
    "Hostel", "Library", "Sports Ground", "Laboratories", "WiFi", 
    "Cafeteria", "Auditorium", "Transport", "Gym", "Medical"
  ];

  useEffect(() => {
    if (id) {
      fetchInstitution();
    }
  }, [id]);

  const fetchInstitution = async () => {
    setIsFetching(true);
    try {
      const response = await institutionAPI.getById(id!);
      if (response.success && response.data) {
        const data = response.data;
        const parseJSON = (val: any) => {
          if (typeof val === 'string' && (val.startsWith('[') || val.startsWith('{'))) {
            try {
              return JSON.parse(val);
            } catch (e) {
              return val;
            }
          }
          return val;
        };

        const fees = parseJSON(data.fees) || {};

        setFormData({
          name: data.name || "",
          category: data.category || "",
          type: data.type || "",
          description: data.description || "",
          address: data.address || "",
          city: data.city || "",
          state: data.state || "",
          country: data.country || "India",
          courses: parseJSON(data.courses) || [],
          feesMin: fees.min || 0,
          feesMax: fees.max || 0,
          feesCurrency: fees.currency || "INR",
          feesPeriod: fees.period || "Yearly",
          facilities: parseJSON(data.facilities) || [],
          logo: data.logo || "",
          image: data.banner || data.image || "",
          status: data.status || "draft",
          verified: !!data.verified,
          phone: data.phone || "",
          email: data.email || "",
          website: data.website || "",
          accreditation: parseJSON(data.accreditation) || []
        });
      }
    } catch (error) {
      console.error("Failed to fetch institution", error);
      toast.error("Failed to load institution details");
    } finally {
      setIsFetching(false);
    }
  };

  const handleSave = async (statusOverride?: string) => {
    setIsLoading(true);
    try {
      const payload: any = {
        name: formData.name,
        category: formData.category,
        type: formData.type,
        description: formData.description,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        courses: formData.courses,
        fees: {
          min: Number(formData.feesMin),
          max: Number(formData.feesMax),
          currency: formData.feesCurrency,
          period: formData.feesPeriod,
        },
        facilities: formData.facilities,
        logo: formData.logo,
        image: formData.image,
        status: statusOverride || formData.status,
        verified: formData.verified,
        phone: formData.phone,
        email: formData.email,
        website: formData.website,
        accreditation: formData.accreditation
      };

      if (id) {
        await institutionAPI.update(id, payload);
        toast.success("Institution updated successfully");
      } else {
        await institutionAPI.create(payload);
        toast.success("Institution created successfully");
      }
      navigate("/admin/institutions");
    } catch (error) {
      console.error("Failed to save institution", error);
      toast.error("Failed to save institution");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/admin/institutions")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold font-heading">
                {id ? "Edit Institution" : "Add New Institution"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Manage institution details, location, and offerings
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => handleSave('draft')}>Save Draft</Button>
            <Button onClick={() => handleSave('published')} disabled={isLoading} className="bg-primary hover:bg-primary/90 text-white">
              {isLoading ? "Saving..." : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Publish Institution
                </>
              )}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white border p-1 h-auto grid grid-cols-2 md:grid-cols-5 gap-1 rounded-xl">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <Building2 className="h-4 w-4 mr-2" /> Overview
            </TabsTrigger>
            <TabsTrigger value="location" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <MapPin className="h-4 w-4 mr-2" /> Location
            </TabsTrigger>
            <TabsTrigger value="academic" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <BookOpen className="h-4 w-4 mr-2" /> Academic
            </TabsTrigger>
            <TabsTrigger value="contact" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <Phone className="h-4 w-4 mr-2" /> Contact
            </TabsTrigger>
            <TabsTrigger value="media" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-lg py-2.5">
              <ImageIcon className="h-4 w-4 mr-2" /> Media
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>Enter the core details of the institution</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Institution Name <span className="text-red-500">*</span></Label>
                        <Input 
                          id="name" 
                          placeholder="e.g. Cambridge Institute of Technology" 
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="category">Category <span className="text-red-500">*</span></Label>
                        <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="School">School (KG-12)</SelectItem>
                            <SelectItem value="College">College (PU/Degree)</SelectItem>
                            <SelectItem value="University">University</SelectItem>
                            <SelectItem value="Professional">Professional Institute</SelectItem>
                            <SelectItem value="Foreign">Foreign Institution</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="type">Institution Type</Label>
                        <Select value={formData.type} onValueChange={(val) => setFormData({...formData, type: val})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Private">Private</SelectItem>
                            <SelectItem value="Public">Public / Government</SelectItem>
                            <SelectItem value="Deemed">Deemed</SelectItem>
                            <SelectItem value="International">International</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="aff">Affiliation / Board</Label>
                        <Input 
                          id="aff" 
                          placeholder="e.g. CBSE, ICSE, VTU, UGC" 
                          value={formData.accreditation.join(', ')}
                          onChange={(e) => setFormData({...formData, accreditation: e.target.value.split(',').map(s => s.trim())})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="desc">About Institution</Label>
                      <Textarea 
                        id="desc" 
                        placeholder="Write a detailed description..." 
                        className="min-h-[150px]"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Status & Visibility</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Published Status</Label>
                        <p className="text-xs text-muted-foreground">Visible to public search</p>
                      </div>
                      <Badge variant={formData.status === 'published' ? "default" : "secondary"}>
                        {formData.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Verified Institution</Label>
                        <p className="text-xs text-muted-foreground">Verified trust badge</p>
                      </div>
                      <Switch 
                        checked={formData.verified} 
                        onCheckedChange={(val) => setFormData({...formData, verified: val})} 
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Location Tab */}
          <TabsContent value="location">
            <Card>
              <CardHeader>
                <CardTitle>Location Details</CardTitle>
                <CardDescription>Address and geographical information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="address">Street Address</Label>
                    <Input 
                      id="address" 
                      placeholder="e.g. 123 Main Street" 
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input 
                      id="city" 
                      placeholder="e.g. Bangalore" 
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State / Province</Label>
                    <Input 
                      id="state" 
                      placeholder="e.g. Karnataka" 
                      value={formData.state}
                      onChange={(e) => setFormData({...formData, state: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input 
                      id="country" 
                      placeholder="e.g. India" 
                      value={formData.country}
                      onChange={(e) => setFormData({...formData, country: e.target.value})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Tab */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>Public contact details for inquiries</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="phone" 
                        className="pl-9"
                        placeholder="+91 00000 00000" 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="email" 
                        className="pl-9"
                        placeholder="contact@institution.edu" 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="website">Website URL</Label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="website" 
                        className="pl-9"
                        placeholder="https://www.institution.edu" 
                        value={formData.website}
                        onChange={(e) => setFormData({...formData, website: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Academic Tab */}
          <TabsContent value="academic">
            <Card>
              <CardHeader>
                <CardTitle>Academic & Facilities</CardTitle>
                <CardDescription>Courses, fees structure, and amenities</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Courses */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Courses Offered</h3>
                  <div className="space-y-2">
                    <Label>Courses (Comma separated)</Label>
                    <Input 
                      placeholder="e.g. Science, Commerce, Arts, Computer Science" 
                      value={formData.courses.join(', ')}
                      onChange={(e) => setFormData({...formData, courses: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                    />
                    <p className="text-xs text-muted-foreground">We'll convert these into tags automatically.</p>
                  </div>
                </div>

                {/* Fees */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Fee Structure</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="minFee">Minimum Fee ({formData.feesCurrency})</Label>
                      <Input 
                        id="minFee" 
                        type="number" 
                        placeholder="e.g. 50000"
                        value={formData.feesMin}
                        onChange={(e) => setFormData({...formData, feesMin: Number(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxFee">Maximum Fee ({formData.feesCurrency})</Label>
                      <Input 
                        id="maxFee" 
                        type="number" 
                        placeholder="e.g. 150000"
                        value={formData.feesMax}
                        onChange={(e) => setFormData({...formData, feesMax: Number(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="period">Fee Period</Label>
                      <Select value={formData.feesPeriod} onValueChange={(val) => setFormData({...formData, feesPeriod: val})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Period" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Yearly">Yearly</SelectItem>
                          <SelectItem value="Semester">Semester</SelectItem>
                          <SelectItem value="Total">Total Course</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Facilities */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Campus Facilities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {facilityOptions.map((facility) => (
                      <div key={facility} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`fac-${facility}`} 
                          checked={formData.facilities.includes(facility)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFormData({...formData, facilities: [...formData.facilities, facility]});
                            } else {
                              setFormData({...formData, facilities: formData.facilities.filter(f => f !== facility)});
                            }
                          }}
                        />
                        <Label htmlFor={`fac-${facility}`} className="font-normal cursor-pointer">{facility}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Media Tab */}
          <TabsContent value="media">
            <Card>
              <CardHeader>
                <CardTitle>Media Gallery</CardTitle>
                <CardDescription>Upload logo and campus photos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Institution Logo URL</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-24 w-24 bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-center overflow-hidden">
                      {formData.logo ? (
                        <img src={formData.logo} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-slate-300" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <Input 
                        placeholder="https://example.com/logo.png" 
                        value={formData.logo}
                        onChange={(e) => setFormData({...formData, logo: e.target.value})}
                      />
                      <p className="text-xs text-muted-foreground">Direct image URL (PNG/JPG)</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Main Institution Image URL</Label>
                  <div className="space-y-2">
                    <Input 
                      placeholder="https://example.com/campus.jpg" 
                      value={formData.image}
                      onChange={(e) => setFormData({...formData, image: e.target.value})}
                    />
                    <div className="aspect-video bg-slate-100 rounded-lg border border-dashed border-slate-300 flex items-center justify-center overflow-hidden">
                      {formData.image ? (
                        <img src={formData.image} alt="Campus" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-center">
                          <ImageIcon className="h-8 w-8 mx-auto text-slate-300 mb-1" />
                          <span className="text-xs text-muted-foreground">Preview will appear here</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}