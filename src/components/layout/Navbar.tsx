import { GraduationCap, BookOpen, Globe, Search, Menu, X, Building2, MapPin, User, LogOut, Heart, GitCompare, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { authAPI } from "@/lib/api-client";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/use-favorites";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, signOut } = useAuth();
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  const navLinks = [
    { name: "Schools", href: "/search?category=schools", path: "/search" },
    { name: "Colleges", href: "/search?category=colleges", path: "/search" },
    { name: "Foreign", href: "/foreign", path: "/foreign" },
    { name: "Courses", href: "/search?category=courses", path: "/search" },
    { name: "Pricing", href: "/pricing", path: "/pricing" },
  ];

  const isHomePage = location.pathname === "/";
  const navbarBg = isScrolled 
    ? "bg-white/90 backdrop-blur-xl shadow-lg border-b border-primary/10 py-3" 
    : isHomePage 
      ? "bg-transparent py-5" 
      : "bg-white py-5";
  
  const textColor = !isScrolled && isHomePage ? "text-white" : "text-slate-600";
  const logoColor = !isScrolled && isHomePage ? "text-white" : "text-slate-900";

  return (
    <header className={cn(
      "fixed top-0 z-50 w-full transition-all duration-500",
      navbarBg
    )}>
      <div className="container px-4 md:px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="bg-primary rounded-xl p-2 shadow-elegant group-hover:scale-110 transition-transform duration-300">
            <GraduationCap className="h-7 w-7 text-white" />
          </div>
          <div className="flex flex-col">
            <span className={cn(
              "text-2xl font-heading font-extrabold tracking-tight leading-none transition-colors",
              logoColor
            )}>
              EduFinder<span className="text-primary">India</span>
            </span>
            <span className={cn(
              "text-[10px] uppercase tracking-[0.2em] font-bold leading-none mt-1 transition-colors",
              !isScrolled && isHomePage ? "text-white/70" : "text-muted-foreground"
            )}>
              Building Futures
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className={cn(
                "text-sm font-bold tracking-wide uppercase transition-all hover:text-primary relative group",
                location.pathname === link.path ? "text-primary" : textColor
              )}
            >
              {link.name}
              <span className={cn(
                "absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full",
                location.pathname === link.path ? "w-full" : ""
              )} />
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-5">
          <div className="flex items-center gap-1">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className={cn(
                  "relative transition-colors rounded-full h-11 w-11",
                  !isScrolled && isHomePage ? "hover:bg-white/10 text-white" : "hover:bg-rose-50 hover:text-rose-500 text-slate-600"
                )}>
                  <Heart className="h-6 w-6" />
                  {favorites.length > 0 && (
                    <span className="absolute top-1 right-1 h-5 w-5 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center border-2 border-white animate-in zoom-in duration-300">
                      {favorites.length}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-[400px] sm:max-w-md">
                <SheetHeader className="pb-6 border-b">
                  <SheetTitle className="flex items-center text-2xl font-bold font-heading">
                    <Heart className="h-7 w-7 mr-3 text-rose-500 fill-rose-500" />
                    Saved Favorites
                  </SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-120px)] mt-6 pr-4">
                  {favorites.length === 0 ? (
                    <div className="text-center py-20">
                      <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Heart className="h-10 w-10 text-slate-200" />
                      </div>
                      <h4 className="text-xl font-bold mb-2">Your wishlist is empty</h4>
                      <p className="text-muted-foreground text-sm max-w-[200px] mx-auto">Start exploring and save institutions you like.</p>
                      <Button className="mt-8 rounded-xl font-bold" asChild>
                        <Link to="/search" onClick={() => setIsOpen(false)}>Explore Now</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {favorites.map((inst) => (
                        <div key={inst.id} className="group relative bg-white border rounded-2xl p-4 hover:shadow-md hover:border-primary/20 transition-all duration-300">
                          <div className="flex gap-4">
                            <div className="h-16 w-16 shrink-0 rounded-xl border bg-white p-2 shadow-sm">
                              <img src={inst.logo} alt="" className="w-full h-full object-contain" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-base truncate group-hover:text-primary transition-colors">
                                <Link to={`/institution/${inst.id}`}>{inst.name}</Link>
                              </h4>
                              <p className="text-xs text-muted-foreground truncate mb-2">{inst.location.city}, {inst.location.country}</p>
                              <Badge variant="secondary" className="text-[10px] py-0 font-bold uppercase tracking-wider">{inst.category}</Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-full shrink-0"
                              onClick={() => toggleFavorite(inst)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </SheetContent>
            </Sheet>
          </div>

          <Separator orientation="vertical" className={cn("h-8 mx-1", !isScrolled && isHomePage ? "bg-white/20" : "bg-slate-200")} />

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className={cn(
                  "relative h-11 w-11 rounded-full p-0 border-2 transition-all overflow-hidden shadow-sm",
                  !isScrolled && isHomePage ? "border-white/20 hover:border-white" : "border-primary/10 hover:border-primary"
                )}>
                  <Avatar className="h-full w-full">
                    <AvatarFallback className="bg-primary text-white text-sm font-bold">
                      {user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl shadow-2xl border-primary/10">
                <DropdownMenuLabel className="p-4">
                  <div className="flex flex-col space-y-2">
                    <p className="text-base font-bold leading-none">{user?.displayName || 'User'}</p>
                    <p className="text-xs font-medium leading-none text-muted-foreground">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="mx-2" />
                <div className="p-1 space-y-1">
                  <DropdownMenuItem className="rounded-xl p-3 cursor-pointer focus:bg-primary/5 focus:text-primary transition-colors font-semibold" asChild>
                    <Link to="/dashboard">
                      <User className="mr-3 h-5 w-5" />
                      Student Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="rounded-xl p-3 cursor-pointer focus:bg-primary/5 focus:text-primary transition-colors font-semibold" asChild>
                    <Link to="/add-institution">
                      <Building2 className="mr-3 h-5 w-5" />
                      Manage Institutions
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="rounded-xl p-3 cursor-pointer focus:bg-primary/5 focus:text-primary transition-colors font-semibold" asChild>
                    <Link to="/dashboard">
                      <Settings className="mr-3 h-5 w-5" />
                      Account Settings
                    </Link>
                  </DropdownMenuItem>
                </div>
                <DropdownMenuSeparator className="mx-2" />
                <DropdownMenuItem onClick={handleLogout} className="rounded-xl p-3 cursor-pointer text-rose-500 focus:bg-rose-50 focus:text-rose-600 transition-colors font-bold">
                  <LogOut className="mr-3 h-5 w-5" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-3">
              <Button variant="ghost" className={cn(
                "font-bold rounded-xl h-11 px-6 transition-all",
                !isScrolled && isHomePage ? "text-white hover:bg-white/10" : "text-slate-600 hover:bg-slate-100"
              )} asChild>
                <Link to="/auth/login">Log In</Link>
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-white font-bold rounded-xl h-11 px-6 shadow-elegant hover:scale-105 active:scale-95 transition-all" asChild>
                <Link to="/auth/signup">Join Now</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className={cn(
                "transition-colors",
                !isScrolled && isHomePage ? "text-white hover:bg-white/10" : "text-slate-600"
              )}>
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-6 mt-6">
                <Link to="/" className="flex items-center gap-2 font-heading font-bold text-xl text-primary" onClick={() => setIsOpen(false)}>
                  <GraduationCap className="h-6 w-6" />
                  EduFinder India
                </Link>
                <div className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.href}
                      className="text-lg font-medium transition-colors hover:text-primary"
                      onClick={() => setIsOpen(false)}
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-col gap-2 mt-4">
                  {isAuthenticated ? (
                    <>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-50 mb-2">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary text-white">
                            {user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{user?.displayName || 'User'}</p>
                          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                        </div>
                      </div>
                      <Button variant="outline" asChild onClick={() => setIsOpen(false)}>
                        <Link to="/dashboard">
                          <User className="mr-2 h-4 w-4" />
                          My Dashboard
                        </Link>
                      </Button>
                      <Button variant="outline" asChild onClick={() => setIsOpen(false)}>
                        <Link to="/add-institution">
                          <Building2 className="mr-2 h-4 w-4" />
                          My Institutions
                        </Link>
                      </Button>
                      <Button variant="ghost" className="text-destructive justify-start" onClick={() => { handleLogout(); setIsOpen(false); }}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" asChild onClick={() => setIsOpen(false)}>
                        <Link to="/auth/login">Log in</Link>
                      </Button>
                      <Button className="bg-primary hover:bg-primary/90" asChild onClick={() => setIsOpen(false)}>
                        <Link to="/auth/signup">Sign Up</Link>
                      </Button>
                    </>
                  )}
                  <Separator className="my-2" />
                  <Button variant="ghost" asChild onClick={() => setIsOpen(false)}>
                    <Link to="/add-institution">
                      <Building2 className="mr-2 h-4 w-4" />
                      Add Institution
                    </Link>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
