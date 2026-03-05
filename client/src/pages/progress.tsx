import { useProgress } from "@/hooks/use-progress";
import { Flame, Trophy, Zap, Skull } from "lucide-react";
import { motion } from "framer-motion";

export default function ProgressPage() {
  const { data: progress, isLoading } = useProgress();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Flame className="w-16 h-16 text-primary animate-pulse" />
      </div>
    );
  }

  // Sort descending by rejections
  const rankings = [...(progress || [])].sort((a, b) => b.totalRejections - a.totalRejections);

  return (
    <div className="space-y-12 pb-16 max-w-5xl mx-auto">
      <div className="text-center space-y-4 pt-8">
        <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter drop-shadow-2xl">
          The <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Standings</span>
        </h1>
        <p className="text-lg text-muted-foreground font-mono max-w-2xl mx-auto">
          Race to 1000. He who fails the most, wins.
        </p>
      </div>

      <div className="space-y-16 mt-16">
        {rankings.map((player, index) => {
          const percentage = Math.min(100, (player.totalRejections / 1000) * 100);
          const isLeader = index === 0 && rankings.length > 1 && player.totalRejections > rankings[1].totalRejections;
          const colorClass = index === 0 ? "from-primary to-secondary" : "from-accent to-destructive";
          const shadowClass = index === 0 ? "shadow-[0_0_30px_rgba(0,240,255,0.4)]" : "shadow-[0_0_30px_rgba(255,140,0,0.4)]";
          
          return (
            <motion.div 
              key={player.userId}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.2, type: "spring", bounce: 0.4 }}
              className="relative"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-4 gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-center text-2xl font-black ${index === 0 ? 'text-primary' : 'text-accent'}`}>
                    #{index + 1}
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-wider flex items-center gap-3">
                      {player.username}
                      {isLeader && <Trophy className="w-6 h-6 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]" />}
                    </h2>
                    <p className="text-muted-foreground font-mono text-sm uppercase tracking-widest mt-1">
                      Status: {percentage < 25 ? 'Initiate' : percentage < 50 ? 'Veteran' : percentage < 75 ? 'Master' : 'Legend'}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-5xl font-black text-white tracking-tighter">
                    {player.totalRejections}
                  </div>
                  <div className="text-sm font-bold text-muted-foreground font-mono uppercase tracking-widest">
                    / 1000 Rejections
                  </div>
                </div>
              </div>

              {/* Huge Progress Bar */}
              <div className="h-10 md:h-12 bg-black/60 rounded-2xl overflow-hidden border border-white/10 relative p-1 shadow-inner">
                {/* Background markers */}
                <div className="absolute inset-0 flex justify-between px-1 pointer-events-none opacity-20">
                  {[...Array(10)].map((_, i) => (
                    <div key={i} className="h-full w-px bg-white" />
                  ))}
                </div>
                
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 2, delay: 0.5 + (index * 0.2), ease: "easeOut" }}
                  className={`h-full bg-gradient-to-r ${colorClass} rounded-xl relative ${shadowClass}`}
                >
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4yKSIvPjwvc3ZnPg==')] opacity-50" />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    {index === 0 ? <Zap className="w-5 h-5 text-white animate-pulse" /> : <Skull className="w-5 h-5 text-white/80" />}
                  </div>
                </motion.div>
              </div>
              
              <div className="flex justify-between mt-2 text-xs font-mono text-muted-foreground/50 px-2">
                <span>0</span>
                <span>250</span>
                <span>500</span>
                <span>750</span>
                <span>1000</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
