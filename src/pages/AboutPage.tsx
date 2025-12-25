import { GraduationCap, Users, Target, Award, Heart, Globe, Lightbulb, Rocket, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { Badge } from "@/components/ui/badge";

export function AboutPage() {
  return (
    <>
      <SEO 
        title="About Us - EduFinder India"
        description="Learn about EduFinder India, our mission to simplify educational institution discovery across India and abroad."
      />
      <div className="font-body">
        {/* Hero Section */}
        <section className="relative py-24 overflow-hidden bg-slate-900 text-white">
          <div className="absolute inset-0 opacity-20">
            <img 
              src="https://images.unsplash.com/photo-1523050338692-7b835634730f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
              alt="Education Background" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="container relative z-10 px-4 md:px-6 text-center">
            <Badge className="mb-6 bg-primary hover:bg-primary text-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest">
              Est. 2018
            </Badge>
            <h1 className="text-4xl md:text-7xl font-heading font-extrabold tracking-tight mb-8">
              Revolutionizing <span className="text-primary">Education Search</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
              We're on a mission to empower every student in India to discover their perfect educational path through data, transparency, and community.
            </p>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="py-12 bg-white border-b relative z-20 -mt-8 mx-4 md:mx-auto max-w-5xl rounded-2xl shadow-xl">
          <div className="container px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl md:text-4xl font-bold text-primary mb-1">50K+</div>
                <div className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold">Institutions</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold text-secondary mb-1">1M+</div>
                <div className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold">Monthly Users</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold text-accent mb-1">200+</div>
                <div className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold">Cities Covered</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold text-indigo-500 mb-1">10K+</div>
                <div className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold">Student Reviews</div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Story */}
        <section className="py-24 bg-white">
          <div className="container px-4 md:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="relative">
                <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl relative">
                  <img 
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                    alt="Our Story" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
                <div className="absolute -bottom-8 -left-8 bg-white p-6 rounded-2xl shadow-xl hidden md:block max-w-[200px] border border-slate-100">
                  <div className="text-4xl font-bold text-primary mb-1">7+</div>
                  <p className="text-sm font-medium text-slate-500">Years of excellence in education advisory</p>
                </div>
                <div className="absolute top-1/2 -right-12 -translate-y-1/2 bg-primary p-8 rounded-3xl text-white shadow-2xl hidden md:block max-w-[280px]">
                  <p className="text-lg font-medium italic">"It started with a simple question: Why is it so hard to find honest information about schools in India?"</p>
                  <p className="mt-4 font-bold text-sm uppercase tracking-wider">- Founder, EduFinder</p>
                </div>
              </div>
              <div className="space-y-8">
                <div className="space-y-4">
                  <h2 className="text-4xl font-heading font-bold text-slate-900">Our Story</h2>
                  <div className="h-1.5 w-20 bg-primary rounded-full" />
                </div>
                <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                  <p>
                    In 2018, EduFinder India was born out of a personal frustration. Our founders noticed that while India had thousands of incredible educational institutions, finding verified, unbiased information about them was a monumental challenge.
                  </p>
                  <p>
                    What started as a small spreadsheet of schools in Bangalore has grown into India's most comprehensive educational directory. We've spent the last 7 years building relationships with institutions, verifying data, and most importantly, giving students a platform to share their real experiences.
                  </p>
                  <p>
                    Today, we serve millions of users across the country, from parents looking for their child's first playschool to professionals seeking global MBA programs.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold">100% Verified</h4>
                      <p className="text-sm text-muted-foreground">Manual data verification</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-secondary/10 flex items-center justify-center shrink-0">
                      <Lightbulb className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <h4 className="font-bold">Student Insights</h4>
                      <p className="text-sm text-muted-foreground">Real reviews from alumni</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="py-24 bg-slate-900 text-white overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
          <div className="container px-4 md:px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="bg-white/5 backdrop-blur-sm p-10 rounded-3xl border border-white/10 group hover:bg-white/10 transition-colors">
                <div className="h-14 w-14 bg-primary rounded-2xl flex items-center justify-center mb-8">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-6 font-heading">Our Mission</h2>
                <p className="text-xl text-slate-300 leading-relaxed italic">
                  "To bridge the gap between educational aspirations and reality by providing a transparent, data-driven, and user-centric platform that simplifies the discovery and decision-making process for every learner."
                </p>
              </div>
              <div className="bg-white/5 backdrop-blur-sm p-10 rounded-3xl border border-white/10 group hover:bg-white/10 transition-colors">
                <div className="h-14 w-14 bg-secondary rounded-2xl flex items-center justify-center mb-8">
                  <Award className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-6 font-heading">Our Vision</h2>
                <p className="text-xl text-slate-300 leading-relaxed italic">
                  "To be India's most trusted educational companion, where every student finds the right environment to flourish, and every institution finds its ideal pupils, creating a more informed and educated nation."
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Values */}
        <section className="py-24 bg-slate-50">
          <div className="container px-4 md:px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">What We Stand For</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Our values aren't just words on a wall; they're the principles that drive every product feature and company decision.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: "Radical Transparency",
                  description: "We show the good, the bad, and the ugly. We believe students deserve the full picture before committing years of their lives.",
                  icon: Globe,
                  color: "bg-blue-500"
                },
                {
                  title: "Unwavering Integrity",
                  description: "We never accept payments to alter ratings or suppress negative reviews. Our trust with the community is our most valuable asset.",
                  icon: Target,
                  color: "bg-rose-500"
                },
                {
                  title: "Obsessive Innovation",
                  description: "The education landscape is changing. We're committed to using AI and data science to make search smarter and more personal.",
                  icon: Rocket,
                  color: "bg-primary"
                }
              ].map((value, i) => (
                <Card key={i} className="border-none shadow-lg hover:shadow-2xl transition-all duration-300 group">
                  <CardContent className="pt-10 pb-8 text-center">
                    <div className={`h-16 w-16 rounded-3xl ${value.color} mx-auto flex items-center justify-center mb-8 group-hover:rotate-6 transition-transform`}>
                      <value.icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">{value.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Leadership */}
        <section className="py-24 bg-white">
          <div className="container px-4 md:px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Meet Our Leadership</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                A diverse team of educators, technologists, and designers working together to build a better future.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { name: "Arjun Sharma", role: "CEO & Co-founder", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80", bio: "Former educator with 15+ years experience in the Indian school system." },
                { name: "Priya Patel", role: "CTO & Co-founder", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80", bio: "Tech visionary passionate about using AI to solve data fragmentation." },
                { name: "Rahul Verma", role: "Head of Product", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80", bio: "Design expert focused on creating intuitive user experiences for students." },
                { name: "Ananya Iyer", role: "Head of Content", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80", bio: "Journalist turned education specialist, ensuring every review is authentic." }
              ].map((member, i) => (
                <div key={i} className="group text-center">
                  <div className="relative mb-6 mx-auto w-48 h-48">
                    <div className="absolute inset-0 bg-primary rounded-full rotate-6 scale-95 opacity-20 group-hover:rotate-12 group-hover:scale-100 transition-all" />
                    <img 
                      src={member.image} 
                      alt={member.name} 
                      className="relative z-10 w-48 h-48 rounded-full object-cover shadow-xl border-4 border-white group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="text-xl font-bold">{member.name}</h3>
                  <p className="text-primary font-medium mb-2">{member.role}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2 px-4">{member.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Partners Section */}
        <section className="py-16 bg-slate-50 border-y">
          <div className="container px-4 md:px-6">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-muted-foreground mb-12">Trusted by leading educational bodies</p>
            <div className="flex flex-wrap justify-center items-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all">
              {['UGC', 'AICTE', 'NAAC', 'NIRF', 'CBSE', 'ICSE'].map((partner) => (
                <div key={partner} className="text-2xl font-black text-slate-400 select-none">
                  {partner}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-1/3 h-full bg-secondary/20 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2" />
          <div className="container relative z-10 px-4 md:px-6 text-center">
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-8">Ready to find your path?</h2>
            <div className="flex flex-wrap justify-center gap-6">
              <Card className="bg-white/5 border-white/10 backdrop-blur-md p-6 max-w-[240px]">
                <CardContent className="p-0">
                  <GraduationCap className="h-10 w-10 text-primary mb-4 mx-auto" />
                  <h4 className="font-bold mb-2">For Students</h4>
                  <p className="text-xs opacity-70 mb-4">Discover institutions across India and abroad.</p>
                  <a href="/search" className="text-sm font-bold text-primary hover:underline">Start Searching &rarr;</a>
                </CardContent>
              </Card>
              <Card className="bg-white/5 border-white/10 backdrop-blur-md p-6 max-w-[240px]">
                <CardContent className="p-0">
                  <Users className="h-10 w-10 text-secondary mb-4 mx-auto" />
                  <h4 className="font-bold mb-2">For Institutions</h4>
                  <p className="text-xs opacity-70 mb-4">Manage your profile and connect with leads.</p>
                  <a href="/add-institution" className="text-sm font-bold text-secondary hover:underline">List Today &rarr;</a>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
