import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./googleAuth";
import { seedDatabase } from "./seedData";

import {
  insertSubjectSchema,
  insertQuestionSchema,
  insertUserAnswerSchema,
  insertUserProgressSchema,
  insertNoteSchema,
  insertPracticeSessionSchema,
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", async (req: any, res) => {
    try {
      if (!req.isAuthenticated || !req.user) {
        return res.status(401).json(null);
      }
      
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(401).json(null);
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect("/login");
    });
  });

  // Subject routes
  app.get("/api/subjects", async (req, res) => {
    try {
      const subjects = await storage.getAllSubjects();
      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.post("/api/subjects", isAuthenticated, async (req, res) => {
    try {
      const validation = insertSubjectSchema.safeParse(req.body);
      if (!validation.success) {
        const errorMessage = fromZodError(validation.error);
        return res.status(400).json({ message: errorMessage.toString() });
      }

      const subject = await storage.createSubject(validation.data);
      res.status(201).json(subject);
    } catch (error) {
      console.error("Error creating subject:", error);
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  // Question routes
  app.get("/api/subjects/:subjectId/questions", async (req, res) => {
    try {
      const { subjectId } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const questions = await storage.getQuestionsBySubject(subjectId, limit, offset);
      const totalCount = await storage.getQuestionCountBySubject(subjectId);
      
      res.json({
        questions,
        pagination: {
          total: totalCount,
          limit,
          offset,
          hasMore: offset + limit < totalCount
        }
      });
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.get("/api/subjects/:subjectId/questions/count", async (req, res) => {
    try {
      const { subjectId } = req.params;
      const count = await storage.getQuestionCountBySubject(subjectId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching question count:", error);
      res.status(500).json({ message: "Failed to fetch question count" });
    }
  });

  app.get("/api/questions/random", async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const subjectId = req.query.subjectId as string;
      const userId = req.user?.id || null; // Get userId if authenticated
      
      const questions = await storage.getRandomQuestions(limit, subjectId, userId);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching random questions:", error);
      res.status(500).json({ message: "Failed to fetch random questions" });
    }
  });

  app.get("/api/questions/:id", async (req, res) => {
    try {
      const question = await storage.getQuestion(req.params.id);
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }
      res.json(question);
    } catch (error) {
      console.error("Error fetching question:", error);
      res.status(500).json({ message: "Failed to fetch question" });
    }
  });

  app.post("/api/questions", isAuthenticated, async (req, res) => {
    try {
      const validation = insertQuestionSchema.safeParse(req.body);
      if (!validation.success) {
        const errorMessage = fromZodError(validation.error);
        return res.status(400).json({ message: errorMessage.toString() });
      }

      const question = await storage.createQuestion(validation.data);
      res.status(201).json(question);
    } catch (error) {
      console.error("Error creating question:", error);
      res.status(500).json({ message: "Failed to create question" });
    }
  });

  // User Answer routes
  app.post("/api/user-answers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validation = insertUserAnswerSchema.safeParse({
        ...req.body,
        userId,
      });
      
      if (!validation.success) {
        const errorMessage = fromZodError(validation.error);
        return res.status(400).json({ message: errorMessage.toString() });
      }

      const userAnswer = await storage.createUserAnswer(validation.data);
      res.status(201).json(userAnswer);
    } catch (error) {
      console.error("Error creating user answer:", error);
      res.status(500).json({ message: "Failed to create user answer" });
    }
  });

  app.get("/api/user-answers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const questionId = req.query.questionId as string;
      
      const userAnswers = await storage.getUserAnswers(userId, questionId);
      res.json(userAnswers);
    } catch (error) {
      console.error("Error fetching user answers:", error);
      res.status(500).json({ message: "Failed to fetch user answers" });
    }
  });

  // User Progress routes
  app.get("/api/user-progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const subjectId = req.query.subjectId as string;
      
      const progress = await storage.getUserProgress(userId, subjectId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching user progress:", error);
      res.status(500).json({ message: "Failed to fetch user progress" });
    }
  });

  app.post("/api/user-progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validation = insertUserProgressSchema.safeParse({
        ...req.body,
        userId,
      });
      
      if (!validation.success) {
        const errorMessage = fromZodError(validation.error);
        return res.status(400).json({ message: errorMessage.toString() });
      }

      const progress = await storage.upsertUserProgress(validation.data);
      res.status(201).json(progress);
    } catch (error) {
      console.error("Error updating user progress:", error);
      res.status(500).json({ message: "Failed to update user progress" });
    }
  });

  // Note routes
  app.get("/api/notes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const subjectId = req.query.subjectId as string;
      const questionId = req.query.questionId as string;
      
      const notes = await storage.getUserNotes(userId, subjectId, questionId);
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.post("/api/notes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validation = insertNoteSchema.safeParse({
        ...req.body,
        userId,
      });
      
      if (!validation.success) {
        const errorMessage = fromZodError(validation.error);
        return res.status(400).json({ message: errorMessage.toString() });
      }

      const note = await storage.createNote(validation.data);
      res.status(201).json(note);
    } catch (error) {
      console.error("Error creating note:", error);
      res.status(500).json({ message: "Failed to create note" });
    }
  });

  // Practice Session routes
  app.get("/api/practice-sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const sessions = await storage.getUserPracticeSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching practice sessions:", error);
      res.status(500).json({ message: "Failed to fetch practice sessions" });
    }
  });

  app.post("/api/practice-sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validation = insertPracticeSessionSchema.safeParse({
        ...req.body,
        userId,
      });
      
      if (!validation.success) {
        const errorMessage = fromZodError(validation.error);
        return res.status(400).json({ message: errorMessage.toString() });
      }

      const session = await storage.createPracticeSession(validation.data);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating practice session:", error);
      res.status(500).json({ message: "Failed to create practice session" });
    }
  });

  app.patch("/api/practice-sessions/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const session = await storage.updatePracticeSession(id, req.body);
      res.json(session);
    } catch (error) {
      console.error("Error updating practice session:", error);
      res.status(500).json({ message: "Failed to update practice session" });
    }
  });

  // Initialize default subjects
  app.post("/api/init-subjects", async (req, res) => {
    try {
      const defaultSubjects = [
        {
          name: "General Aptitude",
          slug: "general-aptitude",
          totalQuestions: 4561,
          icon: "fas fa-brain",
          description: "Verbal ability, numerical ability, logical reasoning, and analytical skills",
        },
        {
          name: "Engineering Mathematics",
          slug: "engineering-mathematics",
          totalQuestions: 12937,
          icon: "fas fa-calculator",
          description: "Linear algebra, calculus, probability and statistics, discrete mathematics",
        },
        {
          name: "Digital Logic",
          slug: "digital-logic",
          totalQuestions: 4024,
          icon: "fas fa-microchip",
          description: "Boolean algebra, combinational and sequential circuits, number systems",
        },
        {
          name: "Programming and Data Structures",
          slug: "programming-ds",
          totalQuestions: 6818,
          icon: "fas fa-code",
          description: "Programming fundamentals, data structures, algorithms implementation",
        },
        {
          name: "Algorithms",
          slug: "algorithms",
          totalQuestions: 5291,
          icon: "fas fa-sort",
          description: "Algorithm design, analysis, complexity, sorting, searching, graph algorithms",
        },
        {
          name: "Theory of Computation",
          slug: "theory-computation",
          totalQuestions: 7366,
          icon: "fas fa-cogs",
          description: "Automata theory, formal languages, computability, complexity theory",
        },
        {
          name: "Compiler Design",
          slug: "compiler-design",
          totalQuestions: 2601,
          icon: "fas fa-language",
          description: "Lexical analysis, parsing, syntax analysis, code generation, optimization",
        },
        {
          name: "Operating System",
          slug: "operating-system",
          totalQuestions: 5624,
          icon: "fas fa-desktop",
          description: "Process management, memory management, file systems, synchronization",
        },
        {
          name: "Databases",
          slug: "databases",
          totalQuestions: 5344,
          icon: "fas fa-database",
          description: "ER model, SQL, normalization, transactions, indexing, query optimization",
        },
        {
          name: "Computer Organization & Architecture",
          slug: "co-architecture",
          totalQuestions: 4135,
          icon: "fas fa-microchip",
          description: "CPU architecture, memory hierarchy, pipelining, cache organization",
        },
        {
          name: "Computer Networks",
          slug: "computer-networks",
          totalQuestions: 5341,
          icon: "fas fa-network-wired",
          description: "Network protocols, routing, switching, transport layer, application layer",
        },
        {
          name: "Artificial Intelligence",
          slug: "artificial-intelligence",
          totalQuestions: 226,
          icon: "fas fa-robot",
          description: "Informed/uninformed search, adversarial search, logic, propositional/predicate reasoning, uncertainty representation",
        },
        {
          name: "Machine Learning",
          slug: "machine-learning",
          totalQuestions: 833,
          icon: "fas fa-brain",
          description: "Supervised learning (regression, classification), unsupervised learning (clustering), neural networks, cross-validation",
        },
        {
          name: "Data Mining and Warehousing",
          slug: "data-mining-warehousing",
          totalQuestions: 45,
          icon: "fas fa-chart-line",
          description: "Data modeling, OLAP/OLTP, association rules, classification, clustering, social network analysis",
        },
      ];

      const subjects = await storage.getAllSubjects();
      if (subjects.length === 0) {
        for (const subject of defaultSubjects) {
          await storage.createSubject(subject);
        }
        res.json({ message: "Default subjects initialized with real GATE Overflow data" });
      } else {
        res.json({ message: "Subjects already exist" });
      }
    } catch (error) {
      console.error("Error initializing subjects:", error);
      res.status(500).json({ message: "Failed to initialize subjects" });
    }
  });

  // Database seeding endpoint 
  app.post("/api/seed-database", async (req, res) => {
    try {
      const result = await seedDatabase();
      res.json({ 
        message: "Database seeded successfully", 
        data: result 
      });
    } catch (error) {
      console.error("Seeding error:", error);
      res.status(500).json({ 
        message: "Failed to seed database", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
