import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Health metrics tracking
export const healthMetrics = pgTable("health_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: date("date").notNull(),
  steps: integer("steps"),
  heartRate: integer("heart_rate"),
  sleepHours: decimal("sleep_hours", { precision: 3, scale: 1 }),
  activeMinutes: integer("active_minutes"),
  caloriesBurned: integer("calories_burned"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Mood tracking - core Wellseen feature
export const moodEntries = pgTable("mood_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  mood: varchar("mood").notNull(), // 'happy', 'neutral', 'sad', 'angry', 'tired'
  notes: text("notes"),
  symptoms: text("symptoms").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Nutrition tracking
export const nutritionEntries = pgTable("nutrition_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  mealType: varchar("meal_type").notNull(), // breakfast, lunch, dinner, snack
  foodDescription: text("food_description"),
  calories: integer("calories"),
  protein: decimal("protein", { precision: 5, scale: 2 }),
  carbs: decimal("carbs", { precision: 5, scale: 2 }),
  fiber: decimal("fiber", { precision: 5, scale: 2 }),
  fat: decimal("fat", { precision: 5, scale: 2 }),
  imageUrl: varchar("image_url"),
  aiAnalysis: jsonb("ai_analysis"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Medications and supplements
export const medications = pgTable("medications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  dosage: varchar("dosage"),
  frequency: varchar("frequency"),
  timeOfDay: varchar("time_of_day"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Medication logs
export const medicationLogs = pgTable("medication_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicationId: varchar("medication_id").notNull().references(() => medications.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  takenAt: timestamp("taken_at").defaultNow(),
});

// Activities
export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  activityType: varchar("activity_type").notNull(),
  duration: integer("duration"), // in minutes
  intensity: varchar("intensity"), // low, medium, high
  caloriesBurned: integer("calories_burned"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Wellness suggestions
export const wellnessSuggestions = pgTable("wellness_suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  suggestion: text("suggestion").notNull(),
  category: varchar("category"), // exercise, breathing, nutrition, mood
  priority: varchar("priority").default("medium"), // low, medium, high
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Community challenges
export const challenges = pgTable("challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  goalType: varchar("goal_type").notNull(), // steps, exercise_minutes, mood_logs
  goalValue: integer("goal_value").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Challenge participants
export const challengeParticipants = pgTable("challenge_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  challengeId: varchar("challenge_id").notNull().references(() => challenges.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  currentProgress: integer("current_progress").default(0),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Friends/connections
export const friendships = pgTable("friendships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").notNull().references(() => users.id),
  addresseeId: varchar("addressee_id").notNull().references(() => users.id),
  status: varchar("status").default("pending"), // pending, accepted, declined
  createdAt: timestamp("created_at").defaultNow(),
});

// EMR data
export const emrData = pgTable("emr_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  dataType: varchar("data_type").notNull(), // allergies, conditions, procedures, etc.
  data: jsonb("data").notNull(),
  isShared: boolean("is_shared").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Daily survey completion tracking
export const dailySurveys = pgTable("daily_surveys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: date("date").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Notification system
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // nutrition, medication, survey, etc.
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  scheduledFor: timestamp("scheduled_for"),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Nutrition notification preferences
export const nutritionNotificationPreferences = pgTable("nutrition_notification_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  breakfastTime: varchar("breakfast_time").default("08:00"),
  lunchTime: varchar("lunch_time").default("12:00"),
  dinnerTime: varchar("dinner_time").default("18:00"),
  enableNotifications: boolean("enable_notifications").default(true),
  reminderMinutes: integer("reminder_minutes").default(30), // remind 30 min after scheduled time
});

// Schema exports
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertHealthMetric = typeof healthMetrics.$inferInsert;
export type HealthMetric = typeof healthMetrics.$inferSelect;

export type InsertMoodEntry = typeof moodEntries.$inferInsert;
export type MoodEntry = typeof moodEntries.$inferSelect;

export type InsertNutritionEntry = typeof nutritionEntries.$inferInsert;
export type NutritionEntry = typeof nutritionEntries.$inferSelect;

export type InsertMedication = typeof medications.$inferInsert;
export type Medication = typeof medications.$inferSelect;

export type InsertMedicationLog = typeof medicationLogs.$inferInsert;
export type MedicationLog = typeof medicationLogs.$inferSelect;

export type InsertActivity = typeof activities.$inferInsert;
export type Activity = typeof activities.$inferSelect;

export type InsertWellnessSuggestion = typeof wellnessSuggestions.$inferInsert;
export type WellnessSuggestion = typeof wellnessSuggestions.$inferSelect;

export type InsertChallenge = typeof challenges.$inferInsert;
export type Challenge = typeof challenges.$inferSelect;

export type InsertChallengeParticipant = typeof challengeParticipants.$inferInsert;
export type ChallengeParticipant = typeof challengeParticipants.$inferSelect;

export type InsertFriendship = typeof friendships.$inferInsert;
export type Friendship = typeof friendships.$inferSelect;

export type InsertEmrData = typeof emrData.$inferInsert;
export type EmrData = typeof emrData.$inferSelect;

export type InsertDailySurvey = typeof dailySurveys.$inferInsert;
export type DailySurvey = typeof dailySurveys.$inferSelect;

export type InsertNotification = typeof notifications.$inferInsert;
export type Notification = typeof notifications.$inferSelect;

export type InsertNutritionNotificationPreferences = typeof nutritionNotificationPreferences.$inferInsert;
export type NutritionNotificationPreferences = typeof nutritionNotificationPreferences.$inferSelect;

// Insert schemas
export const insertHealthMetricSchema = createInsertSchema(healthMetrics).omit({ id: true, createdAt: true });
export const insertMoodEntrySchema = createInsertSchema(moodEntries).omit({ id: true, createdAt: true });
export const insertNutritionEntrySchema = createInsertSchema(nutritionEntries).omit({ id: true, createdAt: true });
export const insertMedicationSchema = createInsertSchema(medications).omit({ id: true, createdAt: true });
export const insertMedicationLogSchema = createInsertSchema(medicationLogs).omit({ id: true });
export const insertActivitySchema = createInsertSchema(activities).omit({ id: true, createdAt: true });
export const insertWellnessSuggestionSchema = createInsertSchema(wellnessSuggestions).omit({ id: true, createdAt: true });
export const insertChallengeSchema = createInsertSchema(challenges).omit({ id: true, createdAt: true });
export const insertChallengeParticipantSchema = createInsertSchema(challengeParticipants).omit({ id: true, joinedAt: true });
export const insertFriendshipSchema = createInsertSchema(friendships).omit({ id: true, createdAt: true });
export const insertEmrDataSchema = createInsertSchema(emrData).omit({ id: true, createdAt: true });
export const insertDailySurveySchema = createInsertSchema(dailySurveys).omit({ id: true, completedAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export const insertNutritionNotificationPreferencesSchema = createInsertSchema(nutritionNotificationPreferences).omit({ id: true });
