import { sql } from "drizzle-orm";
import {
  sqliteTable,
  text,
  integer,
  blob,
  real,
} from "drizzle-orm/sqlite-core";
import crypto from "crypto";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for authentication
export const sessions = sqliteTable("sessions", {
  sid: text("sid").primaryKey(),
  sess: text("sess", { mode: "json" }).notNull(),
  expire: integer("expire", { mode: "timestamp" }).notNull(),
});

// User storage table for authentication
export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const subjects = sqliteTable("subjects", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  totalQuestions: integer("total_questions").notNull().default(0),
  icon: text("icon").notNull(),
  description: text("description"),
});

export const questions = sqliteTable("questions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  subjectId: text("subject_id").notNull().references(() => subjects.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  options: text("options", { mode: "json" }).notNull(),
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation"),
  difficulty: text("difficulty").notNull(), // easy, medium, hard
  topic: text("topic").notNull(),
  year: text("year").notNull(),
  questionNumber: integer("question_number").notNull(),
  sourceUrl: text("source_url"), // GATE Overflow link
  tags: text("tags", { mode: "json" }).default([]),
});

export const userAnswers = sqliteTable("user_answers", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  questionId: text("question_id").notNull().references(() => questions.id),
  selectedAnswer: text("selected_answer").notNull(),
  isCorrect: integer("is_correct", { mode: "boolean" }).notNull(),
  timeSpent: integer("time_spent"), // in seconds
  answeredAt: integer("answered_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const userProgress = sqliteTable("user_progress", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  subjectId: text("subject_id").notNull().references(() => subjects.id),
  questionsAttempted: integer("questions_attempted").default(0),
  questionsCorrect: integer("questions_correct").default(0),
  totalTimeSpent: integer("total_time_spent").default(0), // in seconds
  lastPracticeAt: integer("last_practice_at", { mode: "timestamp" }),
  streak: integer("streak").default(0),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const notes = sqliteTable("notes", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  subjectId: text("subject_id").references(() => subjects.id),
  questionId: text("question_id").references(() => questions.id),
  content: text("content").notNull(),
  type: text("type").notNull(), // "subject" or "question"
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export const practiceSessions = sqliteTable("practice_sessions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id),
  subjectId: text("subject_id").references(() => subjects.id),
  sessionType: text("session_type").notNull(), // "practice", "mock", "random"
  totalQuestions: integer("total_questions").notNull(),
  questionsAnswered: integer("questions_answered").default(0),
  correctAnswers: integer("correct_answers").default(0),
  totalTimeSpent: integer("total_time_spent").default(0),
  status: text("status").notNull().default("active"), // "active", "completed", "paused"
  startedAt: integer("started_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  completedAt: integer("completed_at", { mode: "timestamp" }),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  userAnswers: many(userAnswers),
  userProgress: many(userProgress),
  notes: many(notes),
  practiceSessions: many(practiceSessions),
}));

export const subjectsRelations = relations(subjects, ({ many }) => ({
  questions: many(questions),
  userProgress: many(userProgress),
  notes: many(notes),
  practiceSessions: many(practiceSessions),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [questions.subjectId],
    references: [subjects.id],
  }),
  userAnswers: many(userAnswers),
  notes: many(notes),
}));

export const userAnswersRelations = relations(userAnswers, ({ one }) => ({
  user: one(users, {
    fields: [userAnswers.userId],
    references: [users.id],
  }),
  question: one(questions, {
    fields: [userAnswers.questionId],
    references: [questions.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [userProgress.subjectId],
    references: [subjects.id],
  }),
}));

export const notesRelations = relations(notes, ({ one }) => ({
  user: one(users, {
    fields: [notes.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [notes.subjectId],
    references: [subjects.id],
  }),
  question: one(questions, {
    fields: [notes.questionId],
    references: [questions.id],
  }),
}));

export const practiceSessionsRelations = relations(practiceSessions, ({ one }) => ({
  user: one(users, {
    fields: [practiceSessions.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [practiceSessions.subjectId],
    references: [subjects.id],
  }),
}));

// Insert schemas
export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
});

export const insertUserAnswerSchema = createInsertSchema(userAnswers).omit({
  id: true,
  answeredAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  updatedAt: true,
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  updatedAt: true,
});

export const insertPracticeSessionSchema = createInsertSchema(practiceSessions).omit({
  id: true,
  startedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type Subject = typeof subjects.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type UserAnswer = typeof userAnswers.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type PracticeSession = typeof practiceSessions.$inferSelect;

export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type InsertUserAnswer = z.infer<typeof insertUserAnswerSchema>;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertPracticeSession = z.infer<typeof insertPracticeSessionSchema>;
