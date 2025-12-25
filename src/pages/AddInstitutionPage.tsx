import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, AlertCircle, CheckCircle2, Building2, MapPin, FileText, Mail, ArrowRight, ArrowLeft, Upload, X, Globe } from "lucide-react";
import { SEO } from "@/components/SEO";
import { getOnboardingStatus, canAddInstitution, type OnboardingStatus } from "@/lib/onboarding-config";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { ApiService } from "@/lib/api-service";
import { blink } from "@/lib/blink";

type Step = 1 | 2 | 3 | 4;

export function AddInstitutionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofUrl, setProofUrl] = useState("");

  const [formData, setFormData] = useState({
    // Step 1: Basic Info
    name: "",
    category: "",
    type: "Private",
    mode: "Offline" as "Online" | "Offline" | "Both",
    description: "",
    // Step 2: Location & Contact
    address: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    phone: "",
    email: "",
    website: "",
    // Step 3: Verification
    registrationNumber: "",
    hasHostel: false,
    // Foreign specific
    ranking: "",
    ielts: "",
    toefl: "",
    gre: false,
    visaInfo: "",
  });

  useEffect(() => {
    const loadOnboardingStatus = async () => {
      const status = await getOnboardingStatus();
      setOnboardingStatus(status);
    };
    loadOnboardingStatus();
  }, []);

  useEffect(() => {
    if (user && !formData.email) {
      setFormData(prev => ({ ...prev, email: user.email }));
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofFile(e.target.files[0]);
    }
  };

  const uploadProof = async () => {
    if (!proofFile) return null;
    
    setIsLoading(true);
    try {
      // Mock upload for now as we don't have a backend upload route yet
      // In production, this would be a multipart/form-data POST to /api/upload
      
      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      const mockUrl = `https://storage.example.com/proofs/${Date.now()}-${proofFile.name}`;
      setProofUrl(mockUrl);
      return mockUrl;
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload proof document");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = async () => {
    if (currentStep === 1) {
      if (!formData.name || !formData.category) {
        toast.error("Please fill in all required fields");
        return;
      }
    } else if (currentStep === 2) {
      if (!formData.address || !formData.city || !formData.state || !formData.email) {
        toast.error("Please fill in all required fields");
        return;
      }
    } else if (currentStep === 3) {
      if (!formData.registrationNumber) {
        toast.error("Please provide registration number");
        return;
      }
      if (!proofFile && !proofUrl) {
        toast.error("Please upload proof of registration");
        return;
      }
      
      // Upload file before moving to last step
      if (proofFile && !proofUrl) {
        const url = await uploadProof();
        if (!url) return;
      }
    }
    
    setCurrentStep((prev) => (prev + 1) as Step);
  };

  const prevStep = () => {
    setCurrentStep((prev) => (prev - 1) as Step);
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Please sign in to list your institution");
      navigate("/auth/login?redirect=/add-institution");
      return;
    }

    const canAdd = await canAddInstitution();
    if (!canAdd) {
      toast.error("Onboarding limit reached");
      return;
    }

    setIsLoading(true);
    try {
      const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      
      const institutionData = {
        id: `inst_${Date.now()}`,
        user_id: user.id,
        name: formData.name,
        slug,
        category: formData.category,
        type: formData.type,
        mode: formData.mode,
        description: formData.description,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        pincode: formData.pincode,
        phone: formData.phone,
        email: formData.email,
        website: formData.website,
        registration_number: formData.registrationNumber,
        proof_url: proofUrl,
        status: 'pending',
        is_verified: '0',
        email_verified: '0',
        ranking: formData.ranking ? parseInt(formData.ranking) : undefined,
        test_requirements: JSON.stringify({
          ielts: formData.ielts,
          toefl: formData.toefl,
          gre: formData.gre
        }),
        visa_info: formData.visaInfo,
        has_hostel: formData.hasHostel ? '1' : '0'
      };

      const response = await institutionAPI.create(institutionData);
      
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create institution');
      }

      // Send verification email via Blink Notification service
      try {
        await blink.notifications.email({
          to: formData.email,
          subject: "Verify Your Institution - EduFinder India",
          text: `
            Hi ${user.displayName || user.email.split('@')[0]},

            Thank you for listing ${formData.name} on EduFinder India.
            
            Please click the link below to verify your institution:
            ${window.location.origin}/verify-institution?id=${response.data?.id}

            Best regards,
            The EduFinder India Team
          `,
          html: `
            <h1>Hi ${user.displayName || user.email.split('@')[0]}!</h1>
            <p>Thank you for listing <strong>${formData.name}</strong> on EduFinder India.</p>
            <p>Please click the link below to verify your institution:</p>
            <a href="${window.location.origin}/verify-institution?id=${response.data?.id}">Verify Institution</a>
            <p>Best regards,<br/>The EduFinder India Team</p>
          `
        });
      } catch (emailError) {
        console.error("Failed to send verification email:", emailError);
      }

      toast.success("Institution submitted! Please check your email for verification.");
      navigate("/user/dashboard");
    } catch (error) {
      console.error("Error creating institution:", error);
      toast.error("Failed to submit institution. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    { id: 1, title: "Identity", icon: Building2 },
    { id: 2, title: "Contact", icon: MapPin },
    { id: 3, title: "Proof", icon: FileText },
    { id: 4, title: "Confirm", icon: Mail },
  ];

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Institution Name *</Label>
                <Input 
                  id="name" 
                  placeholder="e.g. Bangalore Institute of Technology" 
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={formData.category} onValueChange={(val) => setFormData(prev => ({ ...prev, category: val }))}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="School">School</SelectItem>
                    <SelectItem value="College">College</SelectItem>
                    <SelectItem value="University">University</SelectItem>
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Foreign">Foreign University</SelectItem>
                    <SelectItem value="Other">Other Skills/Vocational</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Institution Type *</Label>
                <Select value={formData.type} onValueChange={(val) => setFormData(prev => ({ ...prev, type: val }))}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Public">Public/Government</SelectItem>
                    <SelectItem value="Private">Private</SelectItem>
                    <SelectItem value="Deemed">Deemed University</SelectItem>
                    <SelectItem value="International">International</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="mode">Mode of Education *</Label>
                <Select value={formData.mode} onValueChange={(val: any) => setFormData(prev => ({ ...prev, mode: val }))}>
                  <SelectTrigger id="mode">
                    <SelectValue placeholder="Select Mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Offline">Offline (Campus)</SelectItem>
                    <SelectItem value="Online">Online</SelectItem>
                    <SelectItem value="Both">Both (Hybrid)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">About Institution</Label>
              <Textarea 
                id="description" 
                placeholder="Brief description about the institution's history, mission, and achievements..." 
                className="min-h-[120px]" 
                value={formData.description}
                onChange={handleChange}
              />
            </div>
            
            {formData.category === 'Foreign' && (
              <div className="space-y-6 p-6 rounded-2xl bg-primary/5 border border-primary/10 animate-in fade-in slide-in-from-top-2">
                <h3 className="font-bold text-primary flex items-center gap-2">
                  <Globe className="h-5 w-5" /> Foreign University Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="ranking">Global Ranking (QS/THE)</Label>
                    <Input
                      id="ranking"
                      type="number"
                      placeholder="e.g. 50"
                      value={formData.ranking}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="visaInfo">Visa Summary</Label>
                    <Input
                      id="visaInfo"
                      placeholder="e.g. F-1 Student Visa Required"
                      value={formData.visaInfo}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="ielts">Min. IELTS Band</Label>
                    <Input
                      id="ielts"
                      placeholder="e.g. 7.0"
                      value={formData.ielts}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toefl">Min. TOEFL Score</Label>
                    <Input
                      id="toefl"
                      placeholder="e.g. 100"
                      value={formData.toefl}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="flex items-center space-x-2 pt-8">
                    <input 
                      type="checkbox" 
                      id="gre" 
                      checked={formData.gre} 
                      onChange={(e) => setFormData(prev => ({ ...prev, gre: e.target.checked }))}
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <Label htmlFor="gre" className="cursor-pointer">GRE/GMAT Required</Label>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="description">About Institution</Label>
              <Textarea 
                id="description" 
                placeholder="Brief description about the institution's history, mission, and achievements..." 
                className="min-h-[120px]" 
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label htmlFor="address">Full Address *</Label>
              <Input 
                id="address" 
                placeholder="Street address, building, etc." 
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input id="city" placeholder="Mumbai" value={formData.city} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State/Province *</Label>
                <Input id="state" placeholder="Maharashtra" value={formData.state} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                {formData.category === 'Foreign' ? (
                  <Select value={formData.country} onValueChange={(val) => setFormData(prev => ({ ...prev, country: val }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USA">USA</SelectItem>
                      <SelectItem value="UK">UK</SelectItem>
                      <SelectItem value="Canada">Canada</SelectItem>
                      <SelectItem value="Australia">Australia</SelectItem>
                      <SelectItem value="Germany">Germany</SelectItem>
                      <SelectItem value="Singapore">Singapore</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Input id="country" placeholder="India" value={formData.country} onChange={handleChange} required />
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="email">Official Email *</Label>
                <Input id="email" type="email" placeholder="contact@institution.com" value={formData.email} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Website URL</Label>
              <Input id="website" placeholder="https://www.institution.edu.in" value={formData.website} onChange={handleChange} />
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label htmlFor="registrationNumber">Registration/License Number *</Label>
              <Input 
                id="registrationNumber" 
                placeholder="Unique identifier for verification" 
                value={formData.registrationNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-4">
              <Label>Proof of Registration (Image or PDF) *</Label>
              <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center space-y-4">
                {proofUrl ? (
                  <div className="flex flex-col items-center">
                    <CheckCircle2 className="h-12 w-12 text-primary mb-2" />
                    <p className="text-sm font-medium">Document Uploaded Successfully</p>
                    <Button variant="ghost" size="sm" onClick={() => { setProofUrl(""); setProofFile(null); }} className="mt-2">
                      <X className="h-4 w-4 mr-2" /> Remove
                    </Button>
                  </div>
                ) : proofFile ? (
                  <div className="flex flex-col items-center">
                    <FileText className="h-12 w-12 text-primary mb-2" />
                    <p className="text-sm font-medium">{proofFile.name}</p>
                    {uploadProgress > 0 && (
                      <div className="w-full max-w-xs mt-4">
                        <Progress value={uploadProgress} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1">{uploadProgress}% uploaded</p>
                      </div>
                    )}
                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm" onClick={() => setProofFile(null)}>Cancel</Button>
                      <Button size="sm" onClick={uploadProof} disabled={isLoading}>Upload Now</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                      <Upload className="h-6 w-6 text-primary" />
                    </div>
                    <p className="text-sm font-medium">Click to upload or drag and drop</p>
                    <p className="text-xs text-muted-foreground">PDF, PNG, JPG (max 5MB)</p>
                    <Input 
                      type="file" 
                      className="hidden" 
                      id="proof-upload" 
                      accept=".pdf,.png,.jpg,.jpeg" 
                      onChange={handleFileChange}
                    />
                    <Button variant="outline" size="sm" className="mt-4" asChild>
                      <label htmlFor="proof-upload" className="cursor-pointer">Select File</label>
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2 py-2">
              <input 
                type="checkbox" 
                id="hasHostel" 
                checked={formData.hasHostel}
                onChange={(e) => setFormData(prev => ({ ...prev, hasHostel: e.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="hasHostel" className="text-sm font-medium cursor-pointer">
                Hostel Facilities Available
              </Label>
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 py-8"
          >
            <div className="h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold">Ready to Submit?</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                We will send a verification link to <strong>{formData.email}</strong>. 
                Please ensure you have access to this email to complete the registration.
              </p>
            </div>
            <div className="bg-muted/50 p-6 rounded-lg text-left space-y-3 max-w-md mx-auto">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Institution:</span>
                <span className="font-medium">{formData.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Category:</span>
                <span className="font-medium">{formData.category}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Location:</span>
                <span className="font-medium">{formData.city}, {formData.state}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Reg. No:</span>
                <span className="font-medium">{formData.registrationNumber}</span>
              </div>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <>
      <SEO
        title="List Your Institution - EduFinder India"
        description="Register your educational institution on EduFinder India. Reach thousands of students and parents. Simple and quick verification process."
      />
      <div className="container px-4 md:px-6 py-12 max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-heading font-bold mb-2">Institution Registration</h1>
          <p className="text-muted-foreground">Follow the steps to get your institution listed and verified.</p>
        </div>

        {onboardingStatus?.isLimitReached && (
          <Alert className="mb-6" variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Onboarding Limit Reached</AlertTitle>
            <AlertDescription>
              We've successfully onboarded our first {onboardingStatus.maxInstitutions} institutions. 
              The registration is temporarily paused. Please contact support.
            </AlertDescription>
          </Alert>
        )}

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            {steps.map((step) => (
              <div 
                key={step.id} 
                className={`flex flex-col items-center space-y-2 transition-colors ${
                  currentStep >= step.id ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <div className={`h-10 w-10 rounded-full border-2 flex items-center justify-center ${
                  currentStep >= step.id ? "border-primary bg-primary/5" : "border-muted"
                }`}>
                  <step.icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium hidden md:block">{step.title}</span>
              </div>
            ))}
          </div>
          <Progress value={(currentStep / 4) * 100} className="h-2" />
        </div>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle>{steps[currentStep - 1].title} Details</CardTitle>
            <CardDescription>
              {currentStep === 1 && "Basic identification of your institution."}
              {currentStep === 2 && "How can students find and reach you?"}
              {currentStep === 3 && "Verification documents and facilities."}
              {currentStep === 4 && "Final review before submission."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              {renderStep()}
            </AnimatePresence>
          </CardContent>
          <CardFooter className="flex justify-between border-t p-6">
            {currentStep > 1 ? (
              <Button variant="outline" onClick={prevStep} disabled={isLoading}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
            ) : (
              <div></div>
            )}
            
            {currentStep < 4 ? (
              <Button onClick={nextStep} disabled={isLoading || onboardingStatus?.isLimitReached}>
                Next Step <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={isLoading}
                className="bg-primary hover:bg-primary/90 min-w-[140px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Confirm & Submit
                  </>
                )}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </>
  );
}