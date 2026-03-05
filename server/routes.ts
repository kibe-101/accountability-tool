import type { Express, Request, Response, NextFunction } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const MemoryStoreSession = MemoryStore(session);

declare module 'express-session' {
  interface SessionData {
    userId: number;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(session({
    store: new MemoryStoreSession({ checkPeriod: 86400000 }),
    secret: process.env.SESSION_SECRET || 'keyboard_cat',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    }
  }));

  // Auth Middleware
  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Auth routes
  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByUsername(input.username);
      if (!user || user.password !== input.password) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      req.session.userId = user.id;
      res.json(user);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    res.json(user);
  });

  // Goal routes
  app.get(api.goals.list.path, requireAuth, async (req, res) => {
    const goals = await storage.getGoals();
    res.json(goals);
  });

  app.post(api.goals.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.goals.create.input.parse(req.body);
      const goal = await storage.createGoal(req.session.userId!, input);
      res.status(201).json(goal);
    } catch (e) {
      if (e instanceof z.ZodError) {
        return res.status(400).json({ message: e.errors[0].message, field: e.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.goals.update.path, requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.goals.update.input.parse(req.body);
      const goal = await storage.getGoal(id);
      if (!goal) return res.status(404).json({ message: "Goal not found" });
      if (goal.userId !== req.session.userId) return res.status(403).json({ message: "Forbidden" });

      const updated = await storage.updateGoal(id, req.session.userId!, input);
      res.json(updated);
    } catch (e) {
      if (e instanceof z.ZodError) {
        return res.status(400).json({ message: e.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.delete(api.goals.delete.path, requireAuth, async (req, res) => {
    const id = parseInt(req.params.id);
    const goal = await storage.getGoal(id);
    if (!goal) return res.status(404).json({ message: "Goal not found" });
    if (goal.userId !== req.session.userId) return res.status(403).json({ message: "Forbidden" });

    await storage.deleteGoal(id, req.session.userId!);
    res.status(204).end();
  });

  // Rejections routes
  app.get(api.rejections.list.path, requireAuth, async (req, res) => {
    const rejections = await storage.getRejections();
    res.json(rejections);
  });

  app.post(api.rejections.create.path, requireAuth, async (req, res) => {
    try {
      const bodySchema = api.rejections.create.input.extend({
        goalId: z.coerce.number(),
      });
      const input = bodySchema.parse(req.body);
      
      const rejection = await storage.createRejection(req.session.userId!, input);
      res.status(201).json(rejection);
    } catch (e) {
      if (e instanceof z.ZodError) {
        return res.status(400).json({ message: e.errors[0].message });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  // Progress routes
  app.get(api.progress.get.path, requireAuth, async (req, res) => {
    const progress = await storage.getProgress();
    res.json(progress);
  });

  // Seed DB Function
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  try {
    const users = await storage.getProgress();
    if (users.length === 0) {
      console.log("Seeding database with initial users...");
      const user1 = await storage.createUser({ username: "Tonny", password: "Noidea@1207" });
      const user2 = await storage.createUser({ username: "VDG", password: "Noidea@1000" });
      
      // Seed initial goals
      const goal1 = await storage.createGoal(user1.id, { title: "Pitch startup idea", description: "Pitching to local angels" });
      const goal2 = await storage.createGoal(user2.id, { title: "Cold email founders", description: "Targeting 10 founders/day" });
      
      // Seed some initial rejections
      await storage.createRejection(user1.id, { goalId: goal1.id, description: "Angel said too early" });
      await storage.createRejection(user2.id, { goalId: goal2.id, description: "No response from founder A" });
    }
  } catch (error) {
    console.error("Failed to seed database:", error);
  }
}
