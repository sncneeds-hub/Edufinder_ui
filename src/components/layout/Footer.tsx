import { GraduationCap, Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-slate-50 border-t">
      <div className="container py-12 md:py-16 px-4 md:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2 font-heading font-bold text-2xl text-primary">
              <div className="bg-primary rounded-lg p-1">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <span>EduFinder<span className="text-foreground/80 font-medium">India</span></span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              India's most trusted educational directory. Helping students discover and compare institutions for a brighter future.
            </p>
            <div className="flex gap-4 pt-2">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="h-9 w-9 rounded-full bg-slate-200/50 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white transition-all">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading font-bold text-sm uppercase tracking-widest mb-6">Explore</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/search?category=schools" className="hover:text-primary transition-colors">Schools (KG-12)</Link></li>
              <li><Link to="/search?category=colleges" className="hover:text-primary transition-colors">Colleges & Universities</Link></li>
              <li><Link to="/foreign" className="hover:text-primary transition-colors">Study Abroad</Link></li>
              <li><Link to="/search?category=courses" className="hover:text-primary transition-colors">Professional Courses</Link></li>
              <li><Link to="/search?category=online" className="hover:text-primary transition-colors">Online Learning</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-bold text-sm uppercase tracking-widest mb-6">Support</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link to="/support" className="hover:text-primary transition-colors font-bold text-primary">Help Center</Link></li>
              <li><Link to="/careers" className="hover:text-primary transition-colors">Careers</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Support</Link></li>
              <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
              <li><Link to="/blog" className="hover:text-primary transition-colors">Education News</Link></li>
              <li><Link to="/add-institution" className="hover:text-primary transition-colors">List Your Institution</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-bold text-sm uppercase tracking-widest mb-6">Legal</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Cookie Policy</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Disclaimer</Link></li>
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <h3 className="font-heading font-bold text-sm uppercase tracking-widest mb-6">Contact</h3>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span>EduFinder Tower, Tech Park, Outer Ring Road, Bangalore, 560103</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <span>+91 80 4567 8900</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary shrink-0" />
                <span>support@edufinder.in</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} EduFinder India. Building the future of education search.</p>
          <div className="flex items-center gap-6">
            <span>Security</span>
            <span>Accessibility</span>
            <div className="flex items-center gap-1 font-medium text-foreground">
              Made with <div className="text-rose-500 animate-pulse">❤️</div> in India
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
