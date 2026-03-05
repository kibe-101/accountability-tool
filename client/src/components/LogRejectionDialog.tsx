import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGoals } from "@/hooks/use-goals";
import { useCreateRejection } from "@/hooks/use-rejections";
import { useAuth } from "@/hooks/use-auth";
import { Flame, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useEffect } from "react";

const logSchema = z.object({
  goalId: z.coerce.number().min(1, "You must select a target goal"),
  description: z.string().min(3, "Describe the rejection briefly"),
  proofUrl: z.string().optional(),
});

type LogFormData = z.infer<typeof logSchema>;

export function LogRejectionDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (o: boolean) => void }) {
  const { data: goals, isLoading: goalsLoading } = useGoals();
  const { user } = useAuth();
  const { mutateAsync: createRejection, isPending } = useCreateRejection();
  const { toast } = useToast();

  const form = useForm<LogFormData>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      description: "",
      proofUrl: "",
    }
  });

  // Reset form when opened
  useEffect(() => {
    if (open) {
      form.reset({ description: "", proofUrl: "" });
    }
  }, [open, form]);

  const userGoals = goals?.filter(g => g.userId === user?.id) || [];

  const onSubmit = async (data: LogFormData) => {
    try {
      await createRejection(data);
      toast({
        title: "REJECTION LOGGED! 🔥",
        description: "Another step towards the 1000. Pain is temporary.",
        className: "bg-background border-accent text-white shadow-[0_0_20px_rgba(255,140,0,0.5)]",
      });
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Mission Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-panel border-accent/30 sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black flex items-center gap-2 text-white uppercase">
            <Flame className="text-accent" /> Log Rejection
          </DialogTitle>
          <DialogDescription className="text-muted-foreground font-mono text-sm">
            Failure is just data. Input the parameters of your attempt.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            <FormField
              control={form.control}
              name="goalId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-widest text-primary">Target Goal</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger className="bg-black/50 border-white/10 h-12 focus:ring-primary focus:border-primary">
                        <SelectValue placeholder="Select the goal you failed at..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-card border-white/10">
                      {goalsLoading ? (
                        <SelectItem value="loading" disabled>Loading objectives...</SelectItem>
                      ) : userGoals.length === 0 ? (
                        <SelectItem value="none" disabled>No active goals found. Create one first.</SelectItem>
                      ) : (
                        userGoals.map(g => (
                          <SelectItem key={g.id} value={g.id.toString()} className="font-bold text-white focus:bg-primary/20 focus:text-primary">
                            {g.title}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-destructive" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-widest text-secondary">Briefing / Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Who rejected you? What did they say?" 
                      className="bg-black/50 border-white/10 min-h-[100px] resize-none focus:ring-secondary focus:border-secondary" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage className="text-destructive" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="proofUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground flex justify-between">
                    <span>Evidence Link</span>
                    <span className="text-muted-foreground/50">(Optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Screenshot URL, Email link..." 
                      className="bg-black/50 border-white/10 h-12 focus:ring-white" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage className="text-destructive" />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              disabled={isPending || userGoals.length === 0} 
              className="w-full h-14 font-black text-lg bg-accent hover:bg-accent/90 text-white border-none shadow-[0_0_15px_rgba(255,140,0,0.5)] transition-all uppercase tracking-widest"
            >
              {isPending ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Transmitting...</>
              ) : (
                "Confirm Rejection"
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
