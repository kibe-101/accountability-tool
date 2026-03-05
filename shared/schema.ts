import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rejections = pgTable("rejections", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  goalId: integer("goal_id").references(() => goals.id).notNull(),
  description: text("description").notNull(),
  proofUrl: text("proof_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertGoalSchema = createInsertSchema(goals).omit({ id: true, createdAt: true, userId: true });
export const insertRejectionSchema = createInsertSchema(rejections).omit({ id: true, createdAt: true, userId: true });

export type User = typeof users.$inferSelect;
export type Goal = typeof goals.$inferSelect;
export type Rejection = typeof rejections.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type InsertRejection = z.infer<typeof insertRejectionSchema>;
