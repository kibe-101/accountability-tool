import { db } from "./db";
import { users, goals, rejections, type User, type Goal, type Rejection, type InsertUser, type InsertGoal, type InsertRejection } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getGoals(): Promise<Goal[]>;
  getGoal(id: number): Promise<Goal | undefined>;
  createGoal(userId: number, goal: InsertGoal): Promise<Goal>;
  updateGoal(id: number, userId: number, updates: Partial<InsertGoal>): Promise<Goal | undefined>;
  deleteGoal(id: number, userId: number): Promise<boolean>;

  getRejections(): Promise<(Rejection & { goal: Goal })[]>;
  createRejection(userId: number, rejection: InsertRejection): Promise<Rejection & { goal: Goal }>;
  
  getProgress(): Promise<{userId: number; username: string; totalRejections: number}[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getGoals(): Promise<Goal[]> {
    return await db.select().from(goals);
  }

  async getGoal(id: number): Promise<Goal | undefined> {
    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    return goal;
  }

  async createGoal(userId: number, goal: InsertGoal): Promise<Goal> {
    const [newGoal] = await db.insert(goals).values({ ...goal, userId }).returning();
    return newGoal;
  }

  async updateGoal(id: number, userId: number, updates: Partial<InsertGoal>): Promise<Goal | undefined> {
    const [updatedGoal] = await db
      .update(goals)
      .set(updates)
      .where(and(eq(goals.id, id), eq(goals.userId, userId)))
      .returning();
    return updatedGoal;
  }

  async deleteGoal(id: number, userId: number): Promise<boolean> {
    const [deleted] = await db
      .delete(goals)
      .where(and(eq(goals.id, id), eq(goals.userId, userId)))
      .returning();
    return !!deleted;
  }

  async getRejections(): Promise<(Rejection & { goal: Goal })[]> {
    const rows = await db
      .select({
        rejection: rejections,
        goal: goals,
      })
      .from(rejections)
      .innerJoin(goals, eq(rejections.goalId, goals.id));
      
    return rows.map(r => ({ ...r.rejection, goal: r.goal }));
  }

  async createRejection(userId: number, rejection: InsertRejection): Promise<Rejection & { goal: Goal }> {
    const [newRejection] = await db.insert(rejections).values({ ...rejection, userId }).returning();
    const [goal] = await db.select().from(goals).where(eq(goals.id, newRejection.goalId));
    return { ...newRejection, goal };
  }

  async getProgress(): Promise<{userId: number; username: string; totalRejections: number}[]> {
    const allUsers = await db.select().from(users);
    const allRejections = await db.select().from(rejections);
    
    return allUsers.map(user => {
      const userRejections = allRejections.filter(r => r.userId === user.id);
      return {
        userId: user.id,
        username: user.username,
        totalRejections: userRejections.length
      };
    });
  }
}

export const storage = new DatabaseStorage();
