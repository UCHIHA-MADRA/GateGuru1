import {
  users,
  subjects,
  questions,
  userAnswers,
  userProgress,
  notes,
  practiceSessions,
  type User,
  type UpsertUser,
  type Subject,
  type Question,
  type UserAnswer,
  type UserProgress,
  type Note,
  type PracticeSession,
  type InsertSubject,
  type InsertQuestion,
  type InsertUserAnswer,
  type InsertUserProgress,
  type InsertNote,
  type InsertPracticeSession,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Subject operations
  getAllSubjects(): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  
  // Question operations
  getQuestionsBySubject(subjectId: string, limit?: number, offset?: number): Promise<Question[]>;
  getQuestion(id: string): Promise<Question | undefined>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  getRandomQuestions(limit: number, subjectId?: string): Promise<Question[]>;
  
  // User Answer operations
  getUserAnswers(userId: string, questionId?: string): Promise<UserAnswer[]>;
  createUserAnswer(userAnswer: InsertUserAnswer): Promise<UserAnswer>;
  
  // User Progress operations
  getUserProgress(userId: string, subjectId?: string): Promise<UserProgress[]>;
  upsertUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  
  // Note operations
  getUserNotes(userId: string, subjectId?: string, questionId?: string): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  
  // Practice Session operations
  getUserPracticeSessions(userId: string): Promise<PracticeSession[]>;
  createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession>;
  updatePracticeSession(id: string, updates: Partial<PracticeSession>): Promise<PracticeSession>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Subject operations
  async getAllSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects).orderBy(subjects.name);
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    return subject;
  }

  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  // Question operations
  async getQuestionsBySubject(subjectId: string, limit = 50, offset = 0): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .where(eq(questions.subjectId, subjectId))
      .limit(limit)
      .offset(offset)
      .orderBy(questions.questionNumber);
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }

  async getRandomQuestions(limit: number, subjectId?: string): Promise<Question[]> {
    let query = db.select().from(questions);
    
    if (subjectId) {
      query = query.where(eq(questions.subjectId, subjectId));
    }
    
    return await query.orderBy(sql`RANDOM()`).limit(limit);
  }

  // User Answer operations
  async getUserAnswers(userId: string, questionId?: string): Promise<UserAnswer[]> {
    let query = db.select().from(userAnswers).where(eq(userAnswers.userId, userId));
    
    if (questionId) {
      query = query.where(and(eq(userAnswers.userId, userId), eq(userAnswers.questionId, questionId)));
    }
    
    return await query.orderBy(desc(userAnswers.answeredAt));
  }

  async createUserAnswer(userAnswer: InsertUserAnswer): Promise<UserAnswer> {
    const [newAnswer] = await db.insert(userAnswers).values(userAnswer).returning();
    return newAnswer;
  }

  // User Progress operations
  async getUserProgress(userId: string, subjectId?: string): Promise<UserProgress[]> {
    let query = db.select().from(userProgress).where(eq(userProgress.userId, userId));
    
    if (subjectId) {
      query = query.where(and(eq(userProgress.userId, userId), eq(userProgress.subjectId, subjectId)));
    }
    
    return await query.orderBy(desc(userProgress.updatedAt));
  }

  async upsertUserProgress(progress: InsertUserProgress): Promise<UserProgress> {
    const [newProgress] = await db
      .insert(userProgress)
      .values(progress)
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.subjectId],
        set: {
          ...progress,
          updatedAt: new Date(),
        },
      })
      .returning();
    return newProgress;
  }

  // Note operations
  async getUserNotes(userId: string, subjectId?: string, questionId?: string): Promise<Note[]> {
    let query = db.select().from(notes).where(eq(notes.userId, userId));
    
    if (subjectId) {
      query = query.where(and(eq(notes.userId, userId), eq(notes.subjectId, subjectId)));
    }
    
    if (questionId) {
      query = query.where(and(eq(notes.userId, userId), eq(notes.questionId, questionId)));
    }
    
    return await query.orderBy(desc(notes.updatedAt));
  }

  async createNote(note: InsertNote): Promise<Note> {
    const [newNote] = await db.insert(notes).values(note).returning();
    return newNote;
  }

  // Practice Session operations
  async getUserPracticeSessions(userId: string): Promise<PracticeSession[]> {
    return await db
      .select()
      .from(practiceSessions)
      .where(eq(practiceSessions.userId, userId))
      .orderBy(desc(practiceSessions.startedAt));
  }

  async createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession> {
    const [newSession] = await db.insert(practiceSessions).values(session).returning();
    return newSession;
  }

  async updatePracticeSession(id: string, updates: Partial<PracticeSession>): Promise<PracticeSession> {
    const [updatedSession] = await db
      .update(practiceSessions)
      .set(updates)
      .where(eq(practiceSessions.id, id))
      .returning();
    return updatedSession;
  }
}

export const storage = new DatabaseStorage();
