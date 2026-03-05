import { useRejections } from "@/hooks/use-rejections";
import { useGoals } from "@/hooks/use-goals";
import { useAuth } from "@/hooks/use-auth";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { format, subDays, startOfDay } from "date-fns";
import { BarChart2, Activity } from "lucide-react";
import { useMemo } from "react";

const COLORS = ['#00f0ff', '#ff00f0', '#ff8c00', '#00ff66', '#ffff00', '#ff0055'];

export default function ReportsPage() {
  const { data: rejections, isLoading: rejectionsLoading } = useRejections();
  const { data: goals, isLoading: goalsLoading } = useGoals();
  const { user } = useAuth();

  const isLoading = rejectionsLoading || goalsLoading;

  const chartData = useMemo(() => {
    if (!rejections || !user) return { timeline: [], pieData: [] };

    // Filter to current user
    const userRejs = rejections.filter(r => r.userId === user.id);

    // 1. Timeline data (last 14 days)
    const timelineMap = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      const date = format(subDays(startOfDay(new Date()), i), 'MMM dd');
      timelineMap.set(date, 0);
    }

    userRejs.forEach(r => {
      if (!r.createdAt) return;
      const dateStr = format(startOfDay(new Date(r.createdAt)), 'MMM dd');
      if (timelineMap.has(dateStr)) {
        timelineMap.set(dateStr, timelineMap.get(dateStr)! + 1);
      }
    });

    const timeline = Array.from(timelineMap.entries()).map(([date, count]) => ({
      date,
      count
    }));

    // 2. Pie Chart data (by goal)
    const goalCounts = new Map<string, number>();
    userRejs.forEach(r => {
      const title = r.goal.title;
      goalCounts.set(title, (goalCounts.get(title) || 0) + 1);
    });

    const pieData = Array.from(goalCounts.entries()).map(([name, value]) => ({
      name,
      value
    }));

    return { timeline, pieData };
  }, [rejections, user]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-primary">
        Loading analytics...
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-white uppercase tracking-tight flex items-center gap-3">
          <BarChart2 className="text-primary w-10 h-10" /> 
          Analytics
        </h1>
        <p className="text-muted-foreground font-mono mt-2">Metrics and analysis of failure patterns.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Timeline Chart */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 lg:col-span-2">
          <h2 className="text-xl font-bold text-white uppercase mb-6 flex items-center gap-2">
            <Activity className="text-secondary" /> Activity Timeline (14 Days)
          </h2>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.timeline} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="rgba(255,255,255,0.5)" 
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12, fontFamily: 'monospace' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.5)"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12, fontFamily: 'monospace' }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(10,10,15,0.9)', border: '1px solid rgba(0,240,255,0.3)', borderRadius: '8px', boxShadow: '0 0 15px rgba(0,240,255,0.2)' }}
                  itemStyle={{ color: '#00f0ff', fontWeight: 'bold' }}
                  labelStyle={{ color: 'rgba(255,255,255,0.8)', marginBottom: '5px', fontFamily: 'monospace' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  name="Rejections"
                  stroke="#00f0ff" 
                  strokeWidth={4}
                  dot={{ r: 4, fill: '#00f0ff', strokeWidth: 0 }}
                  activeDot={{ r: 8, fill: '#fff', stroke: '#00f0ff', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Pie Chart */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 lg:col-span-1 min-h-[400px] flex flex-col">
          <h2 className="text-xl font-bold text-white uppercase mb-2">
            Distribution by Target
          </h2>
          <p className="text-xs text-muted-foreground font-mono mb-6">Where are your failures concentrated?</p>
          
          {chartData.pieData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground/50 font-mono text-sm border border-dashed border-white/5 rounded-xl m-4">
              INSUFFICIENT DATA
            </div>
          ) : (
            <div className="flex-1 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(10,10,15,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span className="text-sm font-bold text-white/80">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
                <span className="text-3xl font-black text-white">{chartData.pieData.reduce((acc, curr) => acc + curr.value, 0)}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">Total</span>
              </div>
            </div>
          )}
        </div>

        {/* Stats Summary Widget */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 lg:col-span-1 flex flex-col justify-center space-y-6">
          <div className="bg-black/40 p-6 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-primary/10 rounded-full blur-[40px] pointer-events-none" />
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Most Resilient Target</h3>
            <p className="text-2xl font-black text-white">
              {chartData.pieData.length > 0 
                ? [...chartData.pieData].sort((a,b) => b.value - a.value)[0].name
                : "N/A"
              }
            </p>
          </div>
          
          <div className="bg-black/40 p-6 rounded-2xl border border-white/5 relative overflow-hidden">
             <div className="absolute right-0 top-0 w-32 h-32 bg-secondary/10 rounded-full blur-[40px] pointer-events-none" />
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Weekly Velocity</h3>
            <p className="text-4xl font-black text-white flex items-end gap-2">
              {chartData.timeline.slice(-7).reduce((acc, curr) => acc + curr.count, 0)}
              <span className="text-sm text-secondary font-mono mb-1">past 7 days</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
