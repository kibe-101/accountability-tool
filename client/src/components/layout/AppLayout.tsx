import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { LogOut, Home, Target, BarChart2, Flame, Plus, Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LogRejectionDialog } from "@/components/LogRejectionDialog";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "The Race", href: "/progress", icon: Flame },
    { label: "Goals", href: "/goals", icon: Target },
    { label: "Reports", href: "/reports", icon: BarChart2 },
  ];

  const handleLogout = async () => {
    await logout();
  };

  const NavLinks = () => (
    <>
      {navItems.map((item) => (
        <Link 
          key={item.href} 
          href={item.href}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-bold tracking-wide ${
            location === item.href 
              ? "bg-primary/10 text-primary neon-border-cyan shadow-[0_0_15px_rgba(0,240,255,0.15)]" 
              : "text-muted-foreground hover:bg-white/5 hover:text-white"
          }`}
        >
          <item.icon className={`w-5 h-5 ${location === item.href ? 'text-primary' : ''}`} />
          {item.label}
        </Link>
      ))}
    </>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col border-r border-white/5 glass-panel z-10 relative">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_20px_rgba(200,0,255,0.4)]">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white leading-tight uppercase tracking-widest">Reject<span className="text-primary">1000</span></h1>
            </div>
          </div>

          <nav className="space-y-2 flex-1">
            <NavLinks />
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
          <Button 
            onClick={() => setIsLogDialogOpen(true)}
            className="w-full h-14 text-lg font-bold bg-gradient-to-r from-accent to-[#ff4500] hover:from-[#ff4500] hover:to-accent text-white shadow-[0_0_20px_rgba(255,140,0,0.4)] hover:shadow-[0_0_30px_rgba(255,140,0,0.6)] border-none transition-all duration-300 transform hover:-translate-y-1"
          >
            <Plus className="w-6 h-6 mr-2" />
            LOG REJECTION
          </Button>
          
          <div className="flex items-center justify-between p-4 rounded-xl bg-black/40 border border-white/5">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Operative</span>
              <span className="text-sm font-bold text-white text-glow-cyan">{user?.username}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
              title="Abort Mission"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 glass-panel border-b border-white/5 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Flame className="w-6 h-6 text-primary" />
          <h1 className="text-lg font-black text-white uppercase tracking-widest">Reject<span className="text-primary">1000</span></h1>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="glass-panel border-r border-white/5 p-6 flex flex-col">
            <nav className="space-y-4 mt-8 flex-1">
              <NavLinks />
            </nav>
            <Button 
              onClick={() => setIsLogDialogOpen(true)}
              className="w-full h-14 mt-auto mb-4 font-bold bg-gradient-to-r from-accent to-[#ff4500] text-white shadow-[0_0_20px_rgba(255,140,0,0.4)] border-none"
            >
              <Plus className="w-5 h-5 mr-2" />
              LOG REJECTION
            </Button>
            <Button variant="ghost" onClick={handleLogout} className="w-full justify-start text-muted-foreground hover:text-destructive">
              <LogOut className="w-5 h-5 mr-3" /> Abort Mission
            </Button>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative pt-16 md:pt-0">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>

      <LogRejectionDialog 
        open={isLogDialogOpen} 
        onOpenChange={setIsLogDialogOpen} 
      />
    </div>
  );
}
