import { useState } from "react";
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal } from "@/hooks/use-goals";
import { useAuth } from "@/hooks/use-auth";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Target, Plus, Edit2, Trash2, Shield, Crosshair } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { type Goal } from "@shared/routes";

const goalSchema = z.object({
  title: z.string().min(3, "Title too short"),
  description: z.string().optional(),
});
type GoalFormData = z.infer<typeof goalSchema>;

export default function GoalsPage() {
  const { data: goals, isLoading } = useGoals();
  const { user } = useAuth();
  const { mutateAsync: createGoal } = useCreateGoal();
  const { mutateAsync: updateGoal } = useUpdateGoal();
  const { mutateAsync: deleteGoal } = useDeleteGoal();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const form = useForm<GoalFormData>({
    resolver: zodResolver(goalSchema),
    defaultValues: { title: "", description: "" }
  });

  const openCreate = () => {
    setEditingGoal(null);
    form.reset({ title: "", description: "" });
    setDialogOpen(true);
  };

  const openEdit = (goal: Goal) => {
    setEditingGoal(goal);
    form.reset({ title: goal.title, description: goal.description || "" });
    setDialogOpen(true);
  };

  const onSubmit = async (data: GoalFormData) => {
    if (editingGoal) {
      await updateGoal({ id: editingGoal.id, ...data });
    } else {
      await createGoal(data);
    }
    setDialogOpen(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to scrub this objective?")) {
      await deleteGoal(id);
    }
  };

  const userGoals = goals?.filter(g => g.userId === user?.id) || [];
  const otherGoals = goals?.filter(g => g.userId !== user?.id) || [];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tight flex items-center gap-3">
            <Target className="text-secondary w-10 h-10" /> 
            Objectives
          </h1>
          <p className="text-muted-foreground font-mono mt-2">Areas of operation where rejection is anticipated.</p>
        </div>
        <Button onClick={openCreate} className="h-12 bg-secondary hover:bg-secondary/80 text-white font-bold tracking-widest shadow-[0_0_15px_rgba(200,0,255,0.4)]">
          <Plus className="w-5 h-5 mr-2" /> NEW OBJECTIVE
        </Button>
      </div>

      <div className="space-y-12">
        <section>
          <h2 className="text-xl font-bold uppercase text-primary mb-6 flex items-center border-b border-primary/20 pb-2">
            <Crosshair className="mr-2 w-5 h-5" /> Your Active Targets
          </h2>
          {isLoading ? (
            <div className="h-32 rounded-xl bg-black/20 animate-pulse" />
          ) : userGoals.length === 0 ? (
            <div className="text-center p-12 glass-panel rounded-2xl border-dashed border-white/10">
              <p className="text-muted-foreground">No targets defined. Establish an objective.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {userGoals.map(goal => (
                  <motion.div 
                    key={goal.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="glass-panel rounded-2xl p-6 border-white/10 hover:border-primary/50 transition-colors group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10 flex flex-col h-full">
                      <h3 className="text-xl font-black text-white mb-2">{goal.title}</h3>
                      <p className="text-sm text-muted-foreground flex-1 mb-6">{goal.description}</p>
                      
                      <div className="flex items-center gap-2 pt-4 border-t border-white/10 mt-auto">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(goal)} className="flex-1 text-white/70 hover:text-white hover:bg-white/10">
                          <Edit2 className="w-4 h-4 mr-2" /> Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(goal.id)} className="flex-1 text-destructive/70 hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="w-4 h-4 mr-2" /> Scrub
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {otherGoals.length > 0 && (
          <section>
            <h2 className="text-xl font-bold uppercase text-muted-foreground mb-6 flex items-center border-b border-white/10 pb-2">
              <Shield className="mr-2 w-5 h-5" /> Rival Objectives
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
              {otherGoals.map(goal => (
                <div key={goal.id} className="bg-black/40 rounded-2xl p-6 border border-white/5 relative overflow-hidden">
                  <div className="absolute top-4 right-4 p-1 bg-white/10 rounded text-[10px] uppercase font-bold font-mono tracking-widest text-white/50">
                    Classified
                  </div>
                  <h3 className="text-lg font-black text-white mb-2 pr-16">{goal.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{goal.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="glass-panel border-primary/30">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase tracking-wider text-white">
              {editingGoal ? "Update Objective" : "New Objective"}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase text-primary">Target Designation</FormLabel>
                    <FormControl>
                      <Input className="bg-black/50 border-white/10 font-bold focus:border-primary focus:ring-primary" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase text-muted-foreground">Parameters (Optional)</FormLabel>
                    <FormControl>
                      <Textarea className="bg-black/50 border-white/10 min-h-[100px] resize-none focus:border-primary" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 text-black mt-6 shadow-[0_0_15px_rgba(0,240,255,0.4)]">
                {editingGoal ? "Save Updates" : "Initialize Target"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
