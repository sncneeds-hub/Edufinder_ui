import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { ComparisonBar } from "../search/ComparisonBar";
import { MobileBottomNav } from "./MobileBottomNav";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen selection:bg-primary selection:text-white">
      <Navbar />
      <main className="flex-grow animate-fade-in pb-16 lg:pb-0">
        {children}
      </main>
      <Footer />
      <ComparisonBar />
      <MobileBottomNav />
    </div>
  );
}