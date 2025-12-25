import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Send, CheckCircle } from "lucide-react";
import { createLead } from "@/lib/lead-manager";
import { analyticsTracker } from "@/lib/analytics-tracker";

interface LeadCaptureFormProps {
  institutionId: string;
  institutionName: string;
  institutionEmail?: string;
  courses: string[];
  trigger?: React.ReactNode;
  source?: string;
}

export function LeadCaptureForm({ 
  institutionId, 
  institutionName, 
  institutionEmail,
  courses,
  trigger,
  source = "profile"
}: LeadCaptureFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    studentName: "",
    studentEmail: "",
    studentPhone: "",
    courseInterest: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.studentName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!formData.studentEmail.trim() || !formData.studentEmail.includes("@")) {
      toast.error("Please enter a valid email");
      return;
    }
    if (!formData.studentPhone.trim() || formData.studentPhone.length < 10) {
      toast.error("Please enter a valid phone number");
      return;
    }
    if (!formData.courseInterest) {
      toast.error("Please select a course");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Save lead to database using lead manager
      await createLead({
        institutionId,
        studentName: formData.studentName,
        studentEmail: formData.studentEmail,
        studentPhone: formData.studentPhone,
        courseInterest: formData.courseInterest,
        message: formData.message || "",
        source,
        metadata: {
          submittedAt: new Date().toISOString(),
          userAgent: navigator.userAgent,
        },
      }, {
        enabled: !!institutionEmail,
        institutionEmail,
      });

      // Log lead analytics event
      analyticsTracker.logEvent(institutionId, 'lead', source);

      // Show success state
      setIsSuccess(true);
      toast.success("Inquiry submitted successfully!");
      
      // Reset form after 2 seconds
      setTimeout(() => {
        setIsOpen(false);
        setIsSuccess(false);
        setFormData({
          studentName: "",
          studentEmail: "",
          studentPhone: "",
          courseInterest: "",
          message: "",
        });
      }, 2000);
    } catch (error) {
      console.error("Error submitting lead:", error);
      toast.error("Failed to submit inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="lg" className="w-full font-bold shadow-md">
            <Send className="mr-2 h-5 w-5" />
            Contact Institution
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            {isSuccess ? "Inquiry Submitted!" : `Inquire About ${institutionName}`}
          </DialogTitle>
        </DialogHeader>
        
        {isSuccess ? (
          <div className="py-8 text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-green-600">Inquiry Submitted Successfully!</p>
              <p className="text-sm text-muted-foreground mt-2">
                The institution will contact you within 24-48 hours.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="font-semibold">Full Name *</Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                value={formData.studentName}
                onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                className="h-11"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="font-semibold">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@example.com"
                value={formData.studentEmail}
                onChange={(e) => setFormData({ ...formData, studentEmail: e.target.value })}
                className="h-11"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="font-semibold">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={formData.studentPhone}
                onChange={(e) => setFormData({ ...formData, studentPhone: e.target.value })}
                className="h-11"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="course" className="font-semibold">Course Interested In *</Label>
              <Select
                value={formData.courseInterest}
                onValueChange={(value) => setFormData({ ...formData, courseInterest: value })}
                required
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course} value={course}>
                      {course}
                    </SelectItem>
                  ))}
                  <SelectItem value="General Inquiry">General Inquiry</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className="font-semibold">Additional Message (Optional)</Label>
              <Textarea
                id="message"
                placeholder="Tell us more about your requirements..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="min-h-[80px]"
              />
            </div>

            <div className="pt-2">
              <Button 
                type="submit" 
                className="w-full h-12 text-base font-bold"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-5 w-5" />
                    Submit Inquiry
                  </>
                )}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              By submitting, you agree to be contacted by the institution regarding your inquiry.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
