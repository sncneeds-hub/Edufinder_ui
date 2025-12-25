import { FileCheck, AlertCircle, Scale, ScrollText } from "lucide-react";
import { SEO } from "@/components/SEO";

export function TermsPage() {
  return (
    <>
      <SEO 
        title="Terms of Service - EduFinder India"
        description="Read the terms and conditions for using EduFinder India platform for discovering educational institutions."
      />
      <div className="font-body pb-20">
      <section className="bg-slate-50 py-20 border-b">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start justify-between">
            <div className="max-w-2xl text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-heading font-bold mb-6">Terms of Service</h1>
              <p className="text-lg text-muted-foreground">
                Please read these terms carefully before using EduFinder India. By using our platform, you agree to these conditions.
              </p>
            </div>
            <div className="h-32 w-32 rounded-3xl bg-secondary/10 flex items-center justify-center shrink-0">
              <Scale className="h-16 w-16 text-secondary" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 container px-4 md:px-6 max-w-4xl">
        <div className="prose prose-slate max-w-none space-y-12">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center">
              <ScrollText className="h-6 w-6 mr-3 text-secondary" />
              1. Acceptance of Terms
            </h2>
            <div className="text-muted-foreground space-y-4 leading-relaxed">
              <p>
                By accessing or using EduFinder India, you agree to comply with and be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
              </p>
              <p>
                EduFinder India provides a directory of educational institutions and related services. We reserve the right to modify or terminate the service for any reason, without notice at any time.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center">
              <FileCheck className="h-6 w-6 mr-3 text-secondary" />
              2. User Responsibilities & Account
            </h2>
            <div className="text-muted-foreground space-y-4 leading-relaxed">
              <p>
                To access certain features of the platform, you may be required to register for an account. You agree to:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Provide accurate, current, and complete information</li>
                <li>Maintain the security of your password and accept all risks of unauthorized access</li>
                <li>Notify us immediately if you discover or otherwise suspect any security breaches related to the platform</li>
                <li>Not use the platform for any illegal or unauthorized purpose</li>
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center">
              <AlertCircle className="h-6 w-6 mr-3 text-secondary" />
              3. Content & Intellectual Property
            </h2>
            <div className="text-muted-foreground space-y-4 leading-relaxed">
              <p>
                All content on this platform, including text, graphics, logos, images, and software, is the property of EduFinder India or its content suppliers and is protected by intellectual property laws.
              </p>
              <p>
                By posting content (reviews, photos, etc.), you grant EduFinder India a non-exclusive, royalty-free, perpetual, and irrevocable right to use, reproduce, and display such content.
              </p>
              <p>
                You may not scrape, crawl, or use automated means to access the platform or its data without our express written permission.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center">
              <Scale className="h-6 w-6 mr-3 text-secondary" />
              4. Disclaimer & Limitation of Liability
            </h2>
            <div className="text-muted-foreground space-y-4 leading-relaxed">
              <p>
                The materials on EduFinder India are provided on an 'as is' basis. EduFinder India makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability.
              </p>
              <p>
                Further, EduFinder India does not warrant or make any representations concerning the accuracy, likely results, or reliability of the use of the materials on its website or otherwise relating to such materials or on any sites linked to this site.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-8 rounded-2xl border border-dashed border-secondary/30">
            <h3 className="font-bold text-xl mb-4 text-secondary-foreground">Changes to Terms</h3>
            <p className="text-muted-foreground mb-6">
              We reserve the right to modify these terms at any time. Your continued use of the platform after changes are posted constitutes acceptance of the new terms.
            </p>
            <a href="/contact" className="text-secondary font-bold hover:underline">Contact Legal Team</a>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
