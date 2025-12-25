import { Shield, Lock, Eye, FileText } from "lucide-react";
import { SEO } from "@/components/SEO";

export function PrivacyPage() {
  return (
    <>
      <SEO 
        title="Privacy Policy - EduFinder India"
        description="Read EduFinder India's privacy policy to understand how we collect, use, and protect your personal information."
      />
      <div className="font-body pb-20">
      <section className="bg-slate-50 py-20 border-b">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start justify-between">
            <div className="max-w-2xl text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-heading font-bold mb-6">Privacy Policy</h1>
              <p className="text-lg text-muted-foreground">
                Last updated: December 21, 2025. Your privacy is important to us. This policy explains how we collect, use, and protect your information.
              </p>
            </div>
            <div className="h-32 w-32 rounded-3xl bg-primary/10 flex items-center justify-center shrink-0">
              <Shield className="h-16 w-16 text-primary" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 container px-4 md:px-6 max-w-4xl">
        <div className="prose prose-slate max-w-none space-y-12">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center">
              <Eye className="h-6 w-6 mr-3 text-primary" />
              1. Information We Collect
            </h2>
            <div className="text-muted-foreground space-y-4 leading-relaxed">
              <p>
                We collect information you provide directly to us when you create an account, list an institution, or submit a review. This may include:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Personal identifiers (name, email address, phone number)</li>
                <li>Institution details (for administrators)</li>
                <li>Content you post (reviews, comments, photos)</li>
                <li>Communication preferences</li>
              </ul>
              <p>
                We also automatically collect certain information when you visit our site, such as your IP address, browser type, and device information.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center">
              <Lock className="h-6 w-6 mr-3 text-primary" />
              2. How We Use Your Information
            </h2>
            <div className="text-muted-foreground space-y-4 leading-relaxed">
              <p>
                We use the collected information for the following purposes:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>To provide and maintain our services</li>
                <li>To verify institution listings and user reviews</li>
                <li>To communicate with you about updates and promotions</li>
                <li>To personalize your experience and show relevant content</li>
                <li>To detect and prevent fraudulent activity</li>
              </ul>
              <p>
                We do not sell your personal information to third parties. We may share data with service providers who assist us in operating our platform, subject to strict confidentiality agreements.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center">
              <Shield className="h-6 w-6 mr-3 text-primary" />
              3. Data Protection (GDPR & Local Laws)
            </h2>
            <div className="text-muted-foreground space-y-4 leading-relaxed">
              <p>
                We are committed to protecting your data. If you are located in the European Economic Area (EEA), you have certain rights under the General Data Protection Regulation (GDPR), including:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>The right to access, update or delete the information we have on you</li>
                <li>The right of rectification</li>
                <li>The right to object</li>
                <li>The right of restriction</li>
                <li>The right to data portability</li>
                <li>The right to withdraw consent</li>
              </ul>
              <p>
                We also comply with local data protection laws in India (Digital Personal Data Protection Act).
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center">
              <FileText className="h-6 w-6 mr-3 text-primary" />
              4. Cookies and Tracking
            </h2>
            <div className="text-muted-foreground space-y-4 leading-relaxed">
              <p>
                We use cookies and similar tracking technologies to track activity on our service and hold certain information.
              </p>
              <p>
                Cookies are files with small amount of data which may include an anonymous unique identifier. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-8 rounded-2xl border border-dashed">
            <h3 className="font-bold text-xl mb-4">Questions about our Privacy Policy?</h3>
            <p className="text-muted-foreground mb-6">
              If you have any questions or concerns regarding our privacy practices, please contact our data protection officer.
            </p>
            <a href="/contact" className="text-primary font-bold hover:underline">Contact Support</a>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
