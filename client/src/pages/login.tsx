import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Flame, Crosshair, Target, ShieldAlert, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Login() {
  const { user, login, isLoggingIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { toast } = useToast();

  if (user) {
    return <Redirect to="/" />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ username, password });
    } catch (err: any) {
      toast({
        title: "Access Denied",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden p-4">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[120px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="w-full max-w-md glass-panel p-8 md:p-12 relative z-10 neon-border-cyan rounded-2xl"
      >
        <div className="flex flex-col items-center mb-10 text-center">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: 360 }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.5 }}
            className="w-20 h-20 bg-gradient-to-br from-primary via-secondary to-accent rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(0,240,255,0.4)]"
          >
            <Flame className="w-10 h-10 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-2">
            Reject<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">1000</span>
          </h1>
          <p className="text-muted-foreground font-mono text-sm tracking-widest uppercase">
            Identify. Attempt. Fail. Repeat.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <Input
                type="text"
                placeholder="Operative ID (Username)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="pl-12 h-14 bg-black/40 border-white/10 text-white placeholder:text-muted-foreground/50 focus:border-primary focus:ring-primary/20 transition-all font-mono"
                required
              />
            </div>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <ShieldAlert className="h-5 w-5 text-secondary" />
              </div>
              <Input
                type="password"
                placeholder="Clearance Code (Password)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-12 h-14 bg-black/40 border-white/10 text-white placeholder:text-muted-foreground/50 focus:border-secondary focus:ring-secondary/20 transition-all font-mono"
                required
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={isLoggingIn || !username || !password}
            className="w-full h-14 text-lg font-black bg-white text-black hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] transition-all uppercase tracking-widest group"
          >
            {isLoggingIn ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <>
                Initiate Login
                <Crosshair className="ml-3 w-5 h-5 opacity-0 group-hover:opacity-100 group-hover:rotate-90 transition-all duration-300" />
              </>
            )}
          </Button>
        </form>
      </motion.div>
      
      <div className="mt-8 text-center text-muted-foreground/50 font-mono text-xs uppercase tracking-widest">
        Unauthorized access strictly prohibited.
      </div>
    </div>
  );
}
