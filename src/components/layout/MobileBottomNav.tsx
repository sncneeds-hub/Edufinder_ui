import { Home, Search as SearchIcon, Heart, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/hooks/use-favorites";

export function MobileBottomNav() {
  const location = useLocation();
  const { favorites } = useFavorites();

  const navItems = [
    {
      icon: Home,
      label: "Home",
      path: "/",
      badge: null
    },
    {
      icon: SearchIcon,
      label: "Search",
      path: "/search",
      badge: null
    },
    {
      icon: Heart,
      label: "Favorites",
      path: "/dashboard",
      badge: favorites.length > 0 ? favorites.length : null
    },
    {
      icon: User,
      label: "Profile",
      path: "/auth/login",
      badge: null
    }
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
      <div className="flex items-center justify-around h-16 px-2 safe-area-bottom">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full gap-1 relative transition-colors touch-target",
                active 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground active:text-primary"
              )}
            >
              <div className="relative">
                <Icon className={cn("h-5 w-5", active && "fill-primary")} />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 flex items-center justify-center h-4 w-4 text-[10px] font-semibold text-white bg-primary rounded-full">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className={cn(
                "text-xs font-medium",
                active && "text-primary"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
