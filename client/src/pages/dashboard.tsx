import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/hooks/use-progress";
import { useRejections } from "@/hooks/use-rejections";
import { Flame, Trophy, Crosshair, Clock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: progress } = useProgress();
  const { data: rejections } = useRejections();

  const userProgress = progress?.find(p => p.userId === user?.id);
  const rejectionsCount = userProgress?.totalRejections || 0;
  
  // Sort and filter recent rejections for user
  const recentRejections = rejections
    ?.filter(r => r.userId === user?.id)
    ?.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    ?.slice(0, 5) || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-8 md:p-12 border-primary/20 neon-border-cyan shadow-[0_0_40px_rgba(0,240,255,0.1)]">
        <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
          <Flame className="w-64 h-64 text-primary" />
        </div>
        
        <div className="relative z-10">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-primary font-mono text-sm font-bold tracking-widest uppercase mb-2"
          >
            Welcome Back, Operative
          </motion.h2>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight max-w-2xl leading-tight mb-8"
          >
            The Road to <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-[#ff4500]">1000 Rejections</span>
          </motion.h1>

          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="flex items-end gap-4"
            >
              <div className="text-7xl md:text-8xl font-black text-white text-glow-cyan leading-none tracking-tighter">
                {rejectionsCount}
              </div>
              <div className="text-2xl text-muted-foreground font-black mb-2 uppercase">/ 1000</div>
            </motion.div>
            
            <div className="flex-1 w-full max-w-md">
              <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">
                <span>Mission Progress</span>
                <span className="text-primary">{(rejectionsCount / 1000 * 100).toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-black/50 rounded-full overflow-hidden border border-white/10 p-0.5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (rejectionsCount / 1000) * 100)}%` }}
                  transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-primary to-secondary rounded-full shadow-[0_0_10px_rgba(0,240,255,0.8)] relative"
                >
                  <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]" />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Race Overview Widget */}
        <div className="lg:col-span-1 glass-panel rounded-3xl p-6 border-white/5 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-black text-white uppercase tracking-wide flex items-center gap-2">
              <Trophy className="text-secondary" /> The Race
            </h3>
            <Link href="/progress" className="text-xs text-muted-foreground hover:text-white uppercase font-bold tracking-wider flex items-center transition-colors">
              Full Standings <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </div>
          
          <div className="space-y-6 flex-1">
            {progress?.sort((a, b) => b.totalRejections - a.totalRejections).map((p, index) => (
              <div key={p.userId} className="relative">
                <div className="flex justify-between items-end mb-2">
                  <span className={`font-bold uppercase tracking-wider ${p.userId === user?.id ? 'text-primary' : 'text-white'}`}>
                    {index + 1}. {p.username}
                  </span>
                  <span className="font-mono font-bold text-lg">{p.totalRejections} <span className="text-xs text-muted-foreground">/ 1000</span></span>
                </div>
                <div className="h-2 bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (p.totalRejections / 1000) * 100)}%` }}
                    transition={{ duration: 1 }}
                    className={`h-full rounded-full ${index === 0 ? 'bg-secondary shadow-[0_0_8px_rgba(200,0,255,0.6)]' : 'bg-muted-foreground'}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Logs Widget */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-black text-white uppercase tracking-wide flex items-center gap-2">
              <Clock className="text-accent" /> Recent Failures
            </h3>
            <Link href="/reports" className="text-xs text-muted-foreground hover:text-white uppercase font-bold tracking-wider flex items-center transition-colors">
              All Logs <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </div>

          <div className="space-y-4">
            {recentRejections.length === 0 ? (
              <div className="text-center p-8 bg-black/20 rounded-xl border border-dashed border-white/10">
                <Crosshair className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground font-mono">No rejections recorded yet. Get out there.</p>
              </div>
            ) : (
              recentRejections.map((rej, i) => (
                <motion.div 
                  key={rej.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-4 rounded-xl bg-black/40 border border-white/5 hover:border-white/20 transition-all group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="inline-block px-2 py-1 rounded-md bg-accent/10 text-accent border border-accent/20 text-xs font-bold uppercase tracking-widest mb-2">
                      {rej.goal.title}
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">
                      {new Date(rej.createdAt!).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-white/90 text-sm">{rej.description}</p>
                  {rej.proofUrl && (
                    <a href={rej.proofUrl} target="_blank" rel="noreferrer" className="inline-block mt-3 text-xs text-primary hover:text-white transition-colors underline decoration-primary/30 underline-offset-4">
                      View Evidence
                    </a>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
