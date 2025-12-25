import { SEO } from "@/components/SEO";
import { 
  HelpCircle, 
  Search, 
  MessageSquare, 
  BookOpen, 
  Mail, 
  Phone, 
  ArrowRight,
  Shield,
  LifeBuoy
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from "react-router-dom";

const HELP_CATEGORIES = [
  {
    title: "Getting Started",
    description: "Learn how to find and compare educational institutions on our platform.",
    icon: BookOpen,
    color: "bg-blue-500",
    links: [
      { text: "How to use filters effectively", href: "/faq" },
      { text: "Creating a student account", href: "/faq" },
      { text: "Comparing institutions side-by-side", href: "/faq" }
    ]
  },
  {
    title: "For Institutions",
    description: "Manage your institution profile, respond to reviews, and track leads.",
    icon: Shield,
    color: "bg-green-500",
    links: [
      { text: "Registering your institution", href: "/faq" },
      { text: "Optimizing your profile", href: "/faq" },
      { text: "Managing student leads", href: "/faq" }
    ]
  },
  {
    title: "Study Abroad",
    description: "Comprehensive guide for students planning to study outside India.",
    icon: LifeBuoy,
    color: "bg-orange-500",
    links: [
      { text: "Visa application process", href: "/faq" },
      { text: "Test score requirements", href: "/faq" },
      { text: "Funding your education", href: "/faq" }
    ]
  }
];

export function SupportPage() {
  return (
    <>
      <SEO 
        title="Help & Support Center - EduFinder India"
        description="Find answers to your questions and get support for using EduFinder India. We're here to help you find the right institution."
      />
      <div className="font-body min-h-screen bg-slate-50/50">
        {/* Search Header */}
        <section className="bg-primary pt-24 pb-32 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <img 
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
              alt="Support Background" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="container relative z-10 px-4 md:px-6 text-center">
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-6">How can we help you?</h1>
            <div className="max-w-2xl mx-auto relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground transition-colors group-focus-within:text-primary" />
              <Input 
                placeholder="Search help articles..." 
                className="h-16 pl-14 text-slate-900 text-lg rounded-full border-none shadow-2xl focus-visible:ring-offset-0"
              />
            </div>
            <p className="mt-6 text-lg opacity-80">
              Popular topics: <span className="underline cursor-pointer hover:opacity-100">admissions</span>, <span className="underline cursor-pointer hover:opacity-100">fees</span>, <span className="underline cursor-pointer hover:opacity-100">study abroad</span>
            </p>
          </div>
        </section>

        {/* Quick Help Cards */}
        <section className="container px-4 md:px-6 -mt-16 relative z-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:shadow-xl transition-all duration-300 border-none group cursor-pointer" asChild>
              <Link to="/faq">
                <CardContent className="p-8 flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                    <HelpCircle className="h-7 w-7 text-primary group-hover:text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl mb-1">Browse FAQs</h3>
                    <p className="text-muted-foreground text-sm">Find quick answers to common questions</p>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 border-none group cursor-pointer" asChild>
              <Link to="/contact">
                <CardContent className="p-8 flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-secondary/10 flex items-center justify-center shrink-0 group-hover:bg-secondary group-hover:text-white transition-colors">
                    <MessageSquare className="h-7 w-7 text-secondary group-hover:text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl mb-1">Contact Support</h3>
                    <p className="text-muted-foreground text-sm">Get personalized help from our team</p>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 border-none group cursor-pointer" asChild>
              <Link to="/blog">
                <CardContent className="p-8 flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:text-white transition-colors">
                    <BookOpen className="h-7 w-7 text-accent group-hover:text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl mb-1">Knowledge Base</h3>
                    <p className="text-muted-foreground text-sm">Read in-depth guides and articles</p>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </div>
        </section>

        {/* Categories */}
        <section className="py-24 container px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold mb-4">Browse by Category</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Select a category to find the specific help articles and documentation you're looking for.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {HELP_CATEGORIES.map((category, idx) => (
              <Card key={idx} className="border-none shadow-md overflow-hidden hover:shadow-lg transition-all">
                <div className={`h-2 ${category.color}`} />
                <CardHeader>
                  <div className={`h-12 w-12 rounded-xl ${category.color} bg-opacity-10 flex items-center justify-center mb-4`}>
                    <category.icon className={`h-6 w-6 ${category.color.replace('bg-', 'text-')}`} />
                  </div>
                  <CardTitle>{category.title}</CardTitle>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4">
                    {category.links.map((link, lIdx) => (
                      <li key={lIdx}>
                        <Link to={link.href} className="flex items-center text-slate-700 hover:text-primary transition-colors group">
                          <ArrowRight className="h-4 w-4 mr-2 text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                          {link.text}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Button variant="ghost" className="w-full mt-6 text-primary hover:text-primary hover:bg-primary/5 p-0 h-auto" asChild>
                    <Link to="/faq" className="justify-start">
                      View all articles <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Contact Strip */}
        <section className="py-20 bg-white border-y">
          <div className="container px-4 md:px-6">
            <div className="bg-slate-900 rounded-3xl p-12 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                <div className="max-w-xl text-center lg:text-left">
                  <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Still can't find what you're looking for?</h2>
                  <p className="text-lg opacity-80 mb-8">
                    Our support team is available 24/7 to help you with any issues or questions you might have.
                  </p>
                  <div className="flex flex-wrap justify-center lg:justify-start gap-6">
                    <div className="flex items-center gap-3">
                      <Mail className="h-6 w-6 text-primary" />
                      <span>support@edufinderindia.com</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-6 w-6 text-secondary" />
                      <span>+91 1800 123 4567</span>
                    </div>
                  </div>
                </div>
                <div className="shrink-0">
                  <Button size="lg" className="h-14 px-10 text-lg font-bold bg-white text-slate-900 hover:bg-slate-100" asChild>
                    <Link to="/contact">Contact Support Now</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
