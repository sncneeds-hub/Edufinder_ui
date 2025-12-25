import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  ShieldCheck, FileText, Star, Landmark, 
  CheckCircle2, ArrowRight, HelpCircle, 
  Globe, BookOpen, Clock, Banknote, 
  ExternalLink, Info
} from "lucide-react";

export default function ResourcesPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("visa");

  useEffect(() => {
    const path = location.pathname.split("/").pop();
    if (path === "visa-guidance") setActiveTab("visa");
    else if (path === "test-prep") setActiveTab("test");
    else if (path === "scholarships") setActiveTab("scholarships");
    else if (path === "education-loans") setActiveTab("loans");
  }, [location.pathname]);

  return (
    <>
      <SEO 
        title="Study Abroad Resources - EduFinder India"
        description="Comprehensive resources for Indian students planning to study abroad. Visa guidance, test preparation, scholarships, and education loans."
      />
      <div className="bg-slate-50 min-h-screen pb-20">
        <div className="bg-slate-900 text-white py-16 mb-12">
          <div className="container px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">Study Abroad Resources</h1>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Everything you need to successfully plan, apply, and fund your international education journey.
            </p>
          </div>
        </div>

        <div className="container px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <div className="flex justify-center">
              <TabsList className="bg-white border p-1 rounded-2xl h-auto flex-wrap justify-center">
                <TabsTrigger value="visa" className="rounded-xl px-6 py-3 data-[state=active]:bg-primary data-[state=active]:text-white">
                  <ShieldCheck className="h-4 w-4 mr-2" /> Visa Guidance
                </TabsTrigger>
                <TabsTrigger value="test" className="rounded-xl px-6 py-3 data-[state=active]:bg-primary data-[state=active]:text-white">
                  <FileText className="h-4 w-4 mr-2" /> Test Prep
                </TabsTrigger>
                <TabsTrigger value="scholarships" className="rounded-xl px-6 py-3 data-[state=active]:bg-primary data-[state=active]:text-white">
                  <Star className="h-4 w-4 mr-2" /> Scholarships
                </TabsTrigger>
                <TabsTrigger value="loans" className="rounded-xl px-6 py-3 data-[state=active]:bg-primary data-[state=active]:text-white">
                  <Landmark className="h-4 w-4 mr-2" /> Education Loans
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Visa Guidance */}
            <TabsContent value="visa" className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                  <Card className="border-none shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-2xl">Step-by-Step Visa Process</CardTitle>
                      <CardDescription>Most student visas follow this general sequence of events.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {[
                        { title: "Receive Offer Letter", desc: "Get an unconditional offer from a recognized university." },
                        { title: "Pay Deposit & Get Confirmation", desc: "Secure your place by paying the tuition deposit and receiving I-20 (USA) or CAS (UK)." },
                        { title: "Proof of Funds", desc: "Gather bank statements and financial documents showing you can cover tuition and living costs." },
                        { title: "Pay SEVIS/IHS Fees", desc: "Pay mandatory immigration health surcharges or student tracking fees." },
                        { title: "Book Appointment", desc: "Schedule your biometric and/or consular interview at the nearest VFS Global or Embassy." },
                        { title: "Attend Interview", desc: "The final step where you discuss your study plans with a visa officer." }
                      ].map((step, i) => (
                        <div key={i} className="flex gap-4">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">
                            {i + 1}
                          </div>
                          <div>
                            <h4 className="font-bold text-lg mb-1">{step.title}</h4>
                            <p className="text-muted-foreground">{step.desc}</p>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card className="border-none shadow-sm bg-blue-600 text-white">
                    <CardHeader>
                      <CardTitle className="text-xl">Commonly Required Documents</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                          "Valid Passport",
                          "Letter of Acceptance",
                          "Academic Transcripts",
                          "Proof of Financial Means",
                          "Health Insurance",
                          "IELTS/TOEFL Scores",
                          "Statement of Purpose",
                          "Passport-size Photos"
                        ].map((doc, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-blue-200" />
                            <span>{doc}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card className="border-none shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-xl">Processing Times</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {[
                        { country: "USA", time: "3-5 weeks", color: "bg-blue-100 text-blue-700" },
                        { country: "UK", time: "3 weeks", color: "bg-red-100 text-red-700" },
                        { country: "Canada", time: "8-12 weeks", color: "bg-red-100 text-red-700" },
                        { country: "Australia", time: "4-6 weeks", color: "bg-yellow-100 text-yellow-700" },
                        { country: "Germany", time: "4-8 weeks", color: "bg-slate-100 text-slate-700" },
                      ].map((item, i) => (
                        <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border">
                          <span className="font-bold">{item.country}</span>
                          <Badge className={item.color + " border-none"}>{item.time}</Badge>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <div className="p-6 rounded-2xl bg-white border shadow-sm text-center">
                    <HelpCircle className="h-10 w-10 text-primary mx-auto mb-4" />
                    <h3 className="font-bold text-lg mb-2">Need Help with Visa?</h3>
                    <p className="text-sm text-muted-foreground mb-6">Our consultants provide expert assistance for student visa applications.</p>
                    <Button className="w-full font-bold">Book Free Call</Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Test Prep */}
            <TabsContent value="test" className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                  {
                    name: "IELTS",
                    fullName: "International English Language Testing System",
                    desc: "The most popular test for studying in UK, Australia, Canada, and New Zealand.",
                    sections: ["Listening (30m)", "Reading (60m)", "Writing (60m)", "Speaking (11-14m)"],
                    fee: "₹17,000 approx",
                    validity: "2 Years"
                  },
                  {
                    name: "TOEFL",
                    fullName: "Test of English as a Foreign Language",
                    desc: "Preferred for US universities, now widely accepted globally.",
                    sections: ["Reading (35m)", "Listening (36m)", "Speaking (16m)", "Writing (29m)"],
                    fee: "$205 approx",
                    validity: "2 Years"
                  },
                  {
                    name: "GRE",
                    fullName: "Graduate Record Examinations",
                    desc: "Mandatory for most Master's and PhD programs in the US and Canada.",
                    sections: ["Verbal Reasoning", "Quantitative Reasoning", "Analytical Writing"],
                    fee: "$228 approx",
                    validity: "5 Years"
                  }
                ].map((test, i) => (
                  <Card key={i} className="border-none shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-primary p-6 text-white">
                      <h3 className="text-3xl font-black mb-1">{test.name}</h3>
                      <p className="text-xs text-primary-foreground/80 font-medium">{test.fullName}</p>
                    </div>
                    <CardContent className="pt-6 flex-1 flex flex-col">
                      <p className="text-muted-foreground mb-6">{test.desc}</p>
                      <div className="space-y-4 mb-8">
                        <p className="font-bold text-sm uppercase tracking-wider text-slate-400">Sections</p>
                        <div className="flex flex-wrap gap-2">
                          {test.sections.map((s, j) => (
                            <Badge key={j} variant="secondary" className="bg-slate-100 text-slate-700">{s}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="mt-auto pt-6 border-t grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase">Approx Fee</p>
                          <p className="font-bold">{test.fee}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase">Validity</p>
                          <p className="font-bold">{test.validity}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Scholarships */}
            <TabsContent value="scholarships" className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="border-none shadow-sm overflow-hidden">
                  <div className="p-1 bg-gradient-to-r from-primary to-purple-600"></div>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5 text-primary" />
                      Government-Funded Scholarships
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      { name: "Chevening Scholarships", country: "UK", desc: "Fully funded masters degrees for high-potential leaders." },
                      { name: "Fulbright-Nehru Fellowships", country: "USA", desc: "For graduate students, professionals and teachers." },
                      { name: "DAAD Scholarships", country: "Germany", desc: "For various academic programs and research in Germany." },
                      { name: "Australia Awards", country: "Australia", desc: "For students from developing countries to study in Australia." }
                    ].map((s, i) => (
                      <div key={i} className="p-4 rounded-xl border bg-slate-50/50 hover:bg-white hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-lg">{s.name}</h4>
                          <Badge>{s.country}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{s.desc}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm overflow-hidden">
                  <div className="p-1 bg-gradient-to-r from-orange-500 to-red-500"></div>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Landmark className="h-5 w-5 text-orange-500" />
                      University-Specific Merit Awards
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground text-sm mb-4">Almost every major university offers merit-based scholarships that can cover 10% to 100% of tuition fees.</p>
                    {[
                      "Harvard University Financial Aid (USA)",
                      "University of Toronto Scholars Program (Canada)",
                      "Oxford University Reach Graduate Scholarships (UK)",
                      "Melbourne International Undergraduate Scholarship (Australia)",
                      "NUS ASEAN Undergraduate Scholarship (Singapore)"
                    ].map((name, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-dashed">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        <span className="font-medium text-sm">{name}</span>
                      </div>
                    ))}
                    <div className="mt-6 p-4 bg-orange-50 rounded-xl border border-orange-100 flex items-start gap-3">
                      <Info className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-orange-800">Note: Most university scholarships require separate applications or early submission of admission forms. Check deadlines carefully!</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Loans */}
            <TabsContent value="loans" className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="bg-white rounded-3xl p-8 md:p-12 border shadow-sm">
                <div className="max-w-3xl mx-auto text-center mb-12">
                  <h2 className="text-3xl font-bold mb-4">Education Loan Comparison</h2>
                  <p className="text-muted-foreground">Finance your international education with top Indian lenders. Compare interest rates and processing fees.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b">
                        <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider">Lender</th>
                        <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider">Interest Rate</th>
                        <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider">Max Amount</th>
                        <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider">Collateral</th>
                        <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {[
                        { bank: "State Bank of India (SBI)", rate: "8.55% - 10.05%", amount: "Up to ₹1.5 Cr", collateral: "Required" },
                        { bank: "HDFC Bank (Credila)", rate: "10.50% - 12.50%", amount: "Need Based", collateral: "Not Always" },
                        { bank: "ICICI Bank", rate: "9.50% - 11.50%", amount: "Up to ₹1 Cr", collateral: "Partial" },
                        { bank: "Bank of Baroda", rate: "9.15% - 10.50%", amount: "Up to ₹1.25 Cr", collateral: "Required" },
                        { bank: "IDFC First Bank", rate: "10.25% - 13.00%", amount: "Up to ₹75 L", collateral: "No Collateral" }
                      ].map((loan, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="py-6 font-bold">{loan.bank}</td>
                          <td className="py-6 text-primary font-bold">{loan.rate}</td>
                          <td className="py-6">{loan.amount}</td>
                          <td className="py-6">
                            <Badge variant="outline" className="font-semibold">{loan.collateral}</Badge>
                          </td>
                          <td className="py-6">
                            <Button size="sm">Check Eligibility</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
