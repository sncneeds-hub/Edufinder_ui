import { SEO } from "@/components/SEO";
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  Users, 
  Rocket, 
  Heart, 
  Laptop, 
  TrendingUp,
  Search,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const OPEN_POSITIONS = [
  {
    title: "Senior Product Designer",
    department: "Design",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "5+ years"
  },
  {
    title: "Full Stack Engineer (React/Node)",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    experience: "3+ years"
  },
  {
    title: "Education Content Specialist",
    department: "Content",
    location: "Bangalore",
    type: "Full-time",
    experience: "2+ years"
  },
  {
    title: "Growth Marketing Manager",
    department: "Marketing",
    location: "Mumbai / Remote",
    type: "Full-time",
    experience: "4+ years"
  }
];

const VALUES = [
  {
    title: "Student First",
    description: "Every decision we make starts with how it benefits the learner's journey.",
    icon: Heart,
    color: "bg-rose-500"
  },
  {
    title: "Radical Transparency",
    description: "We believe in honest information, whether it's institution data or internal feedback.",
    icon: Users,
    color: "bg-blue-500"
  },
  {
    title: "Iterate to Excellence",
    description: "We ship fast, learn faster, and never settle for 'good enough'.",
    icon: Rocket,
    color: "bg-primary"
  },
  {
    title: "Remote-First Culture",
    description: "Work from wherever you're most productive. We value output over seat time.",
    icon: Laptop,
    color: "bg-indigo-500"
  }
];

export function CareersPage() {
  return (
    <>
      <SEO 
        title="Careers - Join EduFinder India"
        description="Help us build the future of education search in India. Join our mission to empower students and parents with the right information."
      />
      <div className="font-body">
        {/* Hero */}
        <section className="bg-slate-900 text-white py-24 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <img 
              src="https://images.unsplash.com/photo-1522071823991-b99c123425be?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
              alt="Careers Hero" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="container relative z-10 px-4 md:px-6 text-center">
            <Badge className="mb-6 bg-primary hover:bg-primary text-white px-4 py-1 text-sm">We're Hiring!</Badge>
            <h1 className="text-4xl md:text-6xl font-heading font-bold mb-6">Build the Future of Education</h1>
            <p className="text-xl opacity-80 max-w-2xl mx-auto mb-10">
              Join a team of passionate individuals dedicated to simplifying the education search for millions of students across India.
            </p>
            <Button size="lg" className="h-14 px-10 text-lg font-bold shadow-xl" asChild>
              <a href="#openings">View Open Positions</a>
            </Button>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-white border-b">
          <div className="container px-4 md:px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-primary mb-1">50+</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest font-bold">Team Members</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-secondary mb-1">10+</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest font-bold">Cities</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-accent mb-1">1M+</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest font-bold">Monthly Users</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-indigo-500 mb-1">4.8</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest font-bold">Glassdoor Rating</div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="py-24 bg-slate-50">
          <div className="container px-4 md:px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Our Values</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                These are the principles that guide our work every day and help us build a product that matters.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {VALUES.map((value, idx) => (
                <Card key={idx} className="border-none shadow-md hover:shadow-xl transition-all group">
                  <CardHeader>
                    <div className={`h-14 w-14 rounded-2xl ${value.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                      <value.icon className="h-7 w-7 text-white" />
                    </div>
                    <CardTitle className="text-xl">{value.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Open Positions */}
        <section id="openings" className="py-24 bg-white">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
              <div className="max-w-2xl">
                <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Open Positions</h2>
                <p className="text-muted-foreground">
                  Don't see a role that fits? We're always looking for talented people. Send your resume to <span className="font-bold text-primary">careers@edufinderindia.com</span>
                </p>
              </div>
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Filter by role..." className="pl-10 h-12 rounded-xl" />
              </div>
            </div>

            <div className="space-y-4">
              {OPEN_POSITIONS.map((job, idx) => (
                <div 
                  key={idx} 
                  className="group bg-white border rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-primary hover:shadow-lg transition-all cursor-pointer"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="rounded-full px-3">{job.department}</Badge>
                      <Badge variant="secondary" className="rounded-full px-3">{job.type}</Badge>
                    </div>
                    <h3 className="text-2xl font-bold group-hover:text-primary transition-colors">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {job.experience}
                      </div>
                    </div>
                  </div>
                  <Button className="rounded-xl h-12 px-8 font-bold group-hover:bg-primary group-hover:scale-105 transition-all">
                    Apply Now <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Perks */}
        <section className="py-24 bg-slate-900 text-white">
          <div className="container px-4 md:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">Life at EduFinder</h2>
                <p className="text-lg opacity-80 mb-8 leading-relaxed">
                  We're building a culture where everyone feels empowered to do their best work. Our perks are designed to support your growth, health, and well-being.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[
                    "Comprehensive Health Insurance",
                    "Learning & Development Budget",
                    "Quarterly Team Retreats",
                    "Flexible Working Hours",
                    "Performance Based Bonuses",
                    "Mental Health Support"
                  ].map((perk, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <TrendingUp className="h-3 w-3 text-primary" />
                      </div>
                      <span className="opacity-90">{perk}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                  alt="Team Life 1" 
                  className="rounded-2xl h-48 w-full object-cover shadow-2xl" 
                />
                <img 
                  src="https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                  alt="Team Life 2" 
                  className="rounded-2xl h-64 w-full object-cover shadow-2xl mt-12" 
                />
                <img 
                  src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                  alt="Team Life 3" 
                  className="rounded-2xl h-64 w-full object-cover shadow-2xl -mt-12" 
                />
                <img 
                  src="https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                  alt="Team Life 4" 
                  className="rounded-2xl h-48 w-full object-cover shadow-2xl" 
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
