import { Mail, Phone, MapPin, Send, MessageSquare, HelpCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { toast } from "sonner";
import { useState } from "react";
import { contactAPI } from "@/lib/api-client";

export function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const data = {
      name: `${formData.get('first-name')} ${formData.get('last-name')}`,
      email: formData.get('email') as string,
      subject: formData.get('subject') as string,
      message: formData.get('message') as string,
      source: 'contact_page'
    };
    
    try {
      const response = await contactAPI.submit(data);
      
      if (response.success) {
        setIsSuccess(true);
        toast.success("Message sent successfully! We'll get back to you soon.");
        form.reset();
      } else {
        toast.error(response.error?.message || "Failed to send message");
      }
    } catch (error) {
      console.error('Error sending contact form:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO 
        title="Contact Us - EduFinder India"
        description="Get in touch with EduFinder India. We're here to help with questions about educational institutions and studying abroad."
      />
      <div className="font-body">
        {/* Hero */}
        <section className="bg-slate-900 text-white py-20 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <img 
              src="https://images.unsplash.com/photo-1516387936261-0f3c27ee3937?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
              alt="Background" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="container relative z-10 px-4 md:px-6 text-center">
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-6">Get in Touch</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Have questions about educational institutions or studying abroad? We're here to help.
            </p>
          </div>
        </section>

        <section className="py-20 bg-white">
          <div className="container px-4 md:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Contact Info */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <h2 className="text-3xl font-heading font-bold">Contact Info</h2>
                  <p className="text-muted-foreground">
                    Our team is available to assist you with any inquiries or feedback.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Mail className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">Email Us</h4>
                      <p className="text-muted-foreground">info@edufinderindia.com</p>
                      <p className="text-muted-foreground">support@edufinderindia.com</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
                      <Phone className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <h4 className="font-bold">Call Us</h4>
                      <p className="text-muted-foreground">+91 1800 123 4567</p>
                      <p className="text-muted-foreground">Mon - Sat, 9am - 6pm</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                      <MapPin className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <h4 className="font-bold">Our Office</h4>
                      <p className="text-muted-foreground">123 Education Hub, MG Road</p>
                      <p className="text-muted-foreground">Bangalore, Karnataka 560001</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl border">
                  <h4 className="font-bold mb-2 flex items-center">
                    <HelpCircle className="h-5 w-5 mr-2 text-primary" />
                    Need Quick Answers?
                  </h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Check our FAQ page for answers to common questions about admissions and institutions.
                  </p>
                  <Button variant="outline" className="w-full" asChild>
                    <a href="/faq">Visit Help Center</a>
                  </Button>
                </div>
              </div>

              {/* Contact Form */}
              <div className="lg:col-span-2">
                {isSuccess ? (
                  <Card className="shadow-xl border-none h-full flex flex-col items-center justify-center p-12 text-center animate-in zoom-in duration-500">
                    <div className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
                      <CheckCircle2 className="h-12 w-12 text-green-600" />
                    </div>
                    <CardTitle className="text-3xl mb-4">Message Sent!</CardTitle>
                    <p className="text-muted-foreground text-lg max-w-md mx-auto mb-8">
                      Thank you for reaching out. We have received your message and our team will get back to you within 24-48 hours.
                    </p>
                    <Button onClick={() => setIsSuccess(false)} variant="outline" className="rounded-full px-8">
                      Send another message
                    </Button>
                  </Card>
                ) : (
                  <Card className="shadow-xl border-none">
                  <CardHeader>
                    <CardTitle className="text-2xl">Send us a Message</CardTitle>
                    <CardDescription>Fill out the form below and we'll get back to you within 24 hours.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="first-name">First Name</Label>
                          <Input id="first-name" name="first-name" placeholder="John" required />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="last-name">Last Name</Label>
                          <Input id="last-name" name="last-name" placeholder="Doe" required />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input id="email" name="email" type="email" placeholder="john@example.com" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input id="subject" name="subject" placeholder="How can we help?" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea id="message" name="message" placeholder="Type your message here..." className="min-h-[150px]" required />
                      </div>
                      <Button type="submit" className="w-full h-12 text-lg font-bold" disabled={isSubmitting}>
                        {isSubmitting ? "Sending..." : (
                          <>
                            Send Message <Send className="ml-2 h-5 w-5" />
                          </>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
