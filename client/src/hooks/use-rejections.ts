import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertRejection } from "@shared/routes";

export function useRejections() {
  return useQuery({
    queryKey: [api.rejections.list.path],
    queryFn: async () => {
      const res = await fetch(api.rejections.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rejections");
      return api.rejections.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateRejection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertRejection) => {
      const validated = api.rejections.create.input.parse({
        ...data,
        goalId: Number(data.goalId), // Coerce number just in case
      });
      const res = await fetch(api.rejections.create.path, {
        method: api.rejections.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = api.rejections.create.responses[400].parse(await res.json());
          throw new Error(err.message);
        }
        throw new Error("Failed to create rejection");
      }
      return api.rejections.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rejections.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.progress.get.path] });
    },
  });
}
