import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Building2, 
  FileText, 
  MapPin, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  GraduationCap,
  BarChart3,
  Globe,
  CreditCard
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isLoading, signOut } = useAuth();

  // Get user role, default to 'user' if not set
  const userRole = user?.role || 'user';

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      toast.error('Please login to access admin panel');
      navigate('/auth/login?redirect=' + encodeURIComponent(location.pathname));
    }
  }, [user, isLoading, navigate, location.pathname]);

  // Check if user has admin access
  useEffect(() => {
    if (user && userRole !== 'super_admin' && userRole !== 'institution_admin') {
      toast.error('You do not have permission to access the admin panel');
      navigate('/');
    }
  }, [user, userRole, navigate]);

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render admin layout if not authenticated
  if (!user) {
    return null;
  }

  const menuItems = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin",
      roles: ['super_admin', 'institution_admin', 'content_editor']
    },
    {
      title: "Institutions",
      icon: Building2,
      href: "/admin/institutions",
      roles: ['super_admin', 'institution_admin']
    },
    {
      title: "Content & Reviews",
      icon: FileText,
      href: "/admin/content",
      roles: ['super_admin', 'content_editor']
    },
    {
      title: "Masters (Loc/Cat)",
      icon: MapPin,
      href: "/admin/masters",
      roles: ['super_admin']
    },
    {
      title: "Leads & Inquiries",
      icon: BarChart3,
      href: "/admin/leads",
      roles: ['super_admin', 'institution_admin']
    },
    {
      title: "Subscriptions",
      icon: CreditCard,
      href: "/admin/subscriptions",
      roles: ['super_admin']
    },
    {
      title: "Users",
      icon: Users,
      href: "/admin/users",
      roles: ['super_admin']
    },
    {
      title: "Settings",
      icon: Settings,
      href: "/admin/settings",
      roles: ['super_admin', 'institution_admin']
    }
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-slate-900 text-white transition-all duration-300 flex flex-col",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="h-16 flex items-center px-4 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2 overflow-hidden">
            <div className="bg-primary rounded-lg p-1.5 shrink-0">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            {isSidebarOpen && (
              <span className="font-heading font-bold text-lg whitespace-nowrap">
                EduFinder<span className="text-primary">Admin</span>
              </span>
            )}
          </Link>
        </div>

        <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {filteredMenu.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group relative",
                location.pathname === item.href 
                  ? "bg-primary text-white shadow-lg shadow-primary/25" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {isSidebarOpen && <span className="font-medium text-sm">{item.title}</span>}
              {!isSidebarOpen && (
                <div className="absolute left-full ml-4 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-50 pointer-events-none">
                  {item.title}
                </div>
              )}
            </Link>
          ))}
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className={cn("flex items-center gap-3", !isSidebarOpen && "justify-center")}>
            <Avatar className="h-9 w-9 border border-slate-600">
              <AvatarFallback className="bg-primary/20 text-primary text-xs">AD</AvatarFallback>
            </Avatar>
            {isSidebarOpen && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate text-white">{user?.name || 'Admin User'}</p>
                <p className="text-xs text-slate-500 truncate capitalize">{userRole.replace('_', ' ')}</p>
              </div>
            )}
            {isSidebarOpen && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-rose-500" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={cn(
        "flex-1 flex flex-col min-h-screen transition-all duration-300",
        isSidebarOpen ? "ml-64" : "ml-20"
      )}>
        {/* Header */}
        <header className="h-16 bg-white border-b px-6 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              {isSidebarOpen ? <Menu className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <h1 className="text-xl font-heading font-bold text-slate-800">
              {menuItems.find(i => i.href === location.pathname)?.title || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <Link to="/" target="_blank">
                <Globe className="h-4 w-4 mr-2" />
                View Site
              </Link>
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
