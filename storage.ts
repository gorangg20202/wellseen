import {
  users,
  healthMetrics,
  moodEntries,
  nutritionEntries,
  medications,
  medicationLogs,
  activities,
  wellnessSuggestions,
  challenges,
  challengeParticipants,
  friendships,
  emrData,
  dailySurveys,
  notifications,
  nutritionNotificationPreferences,
  type User,
  type UpsertUser,
  type HealthMetric,
  type InsertHealthMetric,
  type MoodEntry,
  type InsertMoodEntry,
  type NutritionEntry,
  type InsertNutritionEntry,
  type Medication,
  type InsertMedication,
  type MedicationLog,
  type InsertMedicationLog,
  type Activity,
  type InsertActivity,
  type WellnessSuggestion,
  type InsertWellnessSuggestion,
  type Challenge,
  type InsertChallenge,
  type ChallengeParticipant,
  type InsertChallengeParticipant,
  type Friendship,
  type InsertFriendship,
  type EmrData,
  type InsertEmrData,
  type DailySurvey,
  type InsertDailySurvey,
  type Notification,
  type InsertNotification,
  type NutritionNotificationPreferences,
  type InsertNutritionNotificationPreferences,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Health metrics
  createHealthMetric(metric: InsertHealthMetric): Promise<HealthMetric>;
  getHealthMetrics(userId: string, limit?: number): Promise<HealthMetric[]>;
  getLatestHealthMetric(userId: string): Promise<HealthMetric | undefined>;

  // Mood tracking
  createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry>;
  getMoodEntries(userId: string, limit?: number): Promise<MoodEntry[]>;
  getLatestMoodEntry(userId: string): Promise<MoodEntry | undefined>;

  // Nutrition tracking
  createNutritionEntry(entry: InsertNutritionEntry): Promise<NutritionEntry>;
  getNutritionEntries(userId: string, date?: string): Promise<NutritionEntry[]>;
  getDailyNutritionSummary(userId: string, date: string): Promise<{
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFiber: number;
    totalFat: number;
  }>;

  // Medications
  createMedication(medication: InsertMedication): Promise<Medication>;
  getMedications(userId: string): Promise<Medication[]>;
  updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication>;
  createMedicationLog(log: InsertMedicationLog): Promise<MedicationLog>;
  getMedicationLogs(userId: string, date?: string): Promise<MedicationLog[]>;

  // Activities
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivities(userId: string, limit?: number): Promise<Activity[]>;

  // Wellness suggestions
  createWellnessSuggestion(suggestion: InsertWellnessSuggestion): Promise<WellnessSuggestion>;
  getWellnessSuggestions(userId: string): Promise<WellnessSuggestion[]>;
  updateWellnessSuggestion(id: string, updates: Partial<InsertWellnessSuggestion>): Promise<WellnessSuggestion>;

  // Challenges
  getActiveChallenges(): Promise<Challenge[]>;
  joinChallenge(participantData: InsertChallengeParticipant): Promise<ChallengeParticipant>;
  getChallengeProgress(userId: string, challengeId: string): Promise<ChallengeParticipant | undefined>;
  updateChallengeProgress(userId: string, challengeId: string, progress: number): Promise<void>;

  // Friends
  createFriendship(friendship: InsertFriendship): Promise<Friendship>;
  getFriends(userId: string): Promise<User[]>;
  getFriendActivity(userId: string, limit?: number): Promise<any[]>;

  // EMR data
  createEmrData(data: InsertEmrData): Promise<EmrData>;
  getEmrData(userId: string): Promise<EmrData[]>;

  // Daily surveys
  createDailySurvey(survey: InsertDailySurvey): Promise<DailySurvey>;
  getSurveyStatus(userId: string, date: string): Promise<DailySurvey | undefined>;

  // Notifications
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string, limit?: number): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<void>;

  // Nutrition notification preferences
  getNutritionNotificationPreferences(userId: string): Promise<NutritionNotificationPreferences | undefined>;
  upsertNutritionNotificationPreferences(userId: string, preferences: Partial<InsertNutritionNotificationPreferences>): Promise<NutritionNotificationPreferences>;
  
  // Wellness feedback and recent mood entries
  getRecentMoodEntry(userId: string): Promise<MoodEntry | undefined>;
  createWellnessFeedback(feedback: any): Promise<any>;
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

  // Health metrics
  async createHealthMetric(metric: InsertHealthMetric): Promise<HealthMetric> {
    const [result] = await db.insert(healthMetrics).values(metric).returning();
    return result;
  }

  async getHealthMetrics(userId: string, limit = 30): Promise<HealthMetric[]> {
    return await db
      .select()
      .from(healthMetrics)
      .where(eq(healthMetrics.userId, userId))
      .orderBy(desc(healthMetrics.date))
      .limit(limit);
  }

  async getLatestHealthMetric(userId: string): Promise<HealthMetric | undefined> {
    const [result] = await db
      .select()
      .from(healthMetrics)
      .where(eq(healthMetrics.userId, userId))
      .orderBy(desc(healthMetrics.date))
      .limit(1);
    return result;
  }

  // Mood tracking
  async createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry> {
    const [result] = await db.insert(moodEntries).values(entry).returning();
    return result;
  }

  async getMoodEntries(userId: string, limit = 30): Promise<MoodEntry[]> {
    return await db
      .select()
      .from(moodEntries)
      .where(eq(moodEntries.userId, userId))
      .orderBy(desc(moodEntries.createdAt))
      .limit(limit);
  }

  async getLatestMoodEntry(userId: string): Promise<MoodEntry | undefined> {
    const [result] = await db
      .select()
      .from(moodEntries)
      .where(eq(moodEntries.userId, userId))
      .orderBy(desc(moodEntries.createdAt))
      .limit(1);
    return result;
  }

  // Nutrition tracking
  async createNutritionEntry(entry: InsertNutritionEntry): Promise<NutritionEntry> {
    const [result] = await db.insert(nutritionEntries).values(entry).returning();
    return result;
  }

  async getNutritionEntries(userId: string, date?: string): Promise<NutritionEntry[]> {
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      
      return await db
        .select()
        .from(nutritionEntries)
        .where(
          and(
            eq(nutritionEntries.userId, userId),
            gte(nutritionEntries.createdAt, startOfDay)
          )
        )
        .orderBy(desc(nutritionEntries.createdAt));
    }

    return await db
      .select()
      .from(nutritionEntries)
      .where(eq(nutritionEntries.userId, userId))
      .orderBy(desc(nutritionEntries.createdAt));
  }

  async getDailyNutritionSummary(userId: string, date: string): Promise<{
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFiber: number;
    totalFat: number;
  }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const [result] = await db
      .select({
        totalCalories: sql<number>`COALESCE(SUM(${nutritionEntries.calories}), 0)`,
        totalProtein: sql<number>`COALESCE(SUM(${nutritionEntries.protein}), 0)`,
        totalCarbs: sql<number>`COALESCE(SUM(${nutritionEntries.carbs}), 0)`,
        totalFiber: sql<number>`COALESCE(SUM(${nutritionEntries.fiber}), 0)`,
        totalFat: sql<number>`COALESCE(SUM(${nutritionEntries.fat}), 0)`,
      })
      .from(nutritionEntries)
      .where(
        and(
          eq(nutritionEntries.userId, userId),
          gte(nutritionEntries.createdAt, startOfDay),
          gte(sql`${endOfDay}`, nutritionEntries.createdAt)
        )
      );

    return result || {
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFiber: 0,
      totalFat: 0,
    };
  }

  // Medications
  async createMedication(medication: InsertMedication): Promise<Medication> {
    const [result] = await db.insert(medications).values(medication).returning();
    return result;
  }

  async getMedications(userId: string): Promise<Medication[]> {
    return await db
      .select()
      .from(medications)
      .where(and(eq(medications.userId, userId), eq(medications.isActive, true)))
      .orderBy(medications.name);
  }

  async updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication> {
    const [result] = await db
      .update(medications)
      .set(medication)
      .where(eq(medications.id, id))
      .returning();
    return result;
  }

  async createMedicationLog(log: InsertMedicationLog): Promise<MedicationLog> {
    const [result] = await db.insert(medicationLogs).values(log).returning();
    return result;
  }

  async getMedicationLogs(userId: string, date?: string): Promise<MedicationLog[]> {
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      return await db
        .select()
        .from(medicationLogs)
        .where(
          and(
            eq(medicationLogs.userId, userId),
            gte(medicationLogs.takenAt, startOfDay),
            gte(sql`${endOfDay}`, medicationLogs.takenAt)
          )
        )
        .orderBy(desc(medicationLogs.takenAt));
    }

    return await db
      .select()
      .from(medicationLogs)
      .where(eq(medicationLogs.userId, userId))
      .orderBy(desc(medicationLogs.takenAt));
  }

  // Activities
  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [result] = await db.insert(activities).values(activity).returning();
    return result;
  }

  async getActivities(userId: string, limit = 20): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }

  // Wellness suggestions
  async createWellnessSuggestion(suggestion: InsertWellnessSuggestion): Promise<WellnessSuggestion> {
    const [result] = await db.insert(wellnessSuggestions).values(suggestion).returning();
    return result;
  }

  async getWellnessSuggestions(userId: string): Promise<WellnessSuggestion[]> {
    return await db
      .select()
      .from(wellnessSuggestions)
      .where(and(eq(wellnessSuggestions.userId, userId), eq(wellnessSuggestions.isCompleted, false)))
      .orderBy(desc(wellnessSuggestions.createdAt))
      .limit(5);
  }

  async updateWellnessSuggestion(id: string, updates: Partial<InsertWellnessSuggestion>): Promise<WellnessSuggestion> {
    const [result] = await db
      .update(wellnessSuggestions)
      .set(updates)
      .where(eq(wellnessSuggestions.id, id))
      .returning();
    return result;
  }

  // Challenges
  async getActiveChallenges(): Promise<Challenge[]> {
    const today = new Date().toISOString().split('T')[0];
    return await db
      .select()
      .from(challenges)
      .where(
        and(
          eq(challenges.isActive, true),
          gte(challenges.endDate, today)
        )
      )
      .orderBy(challenges.startDate);
  }

  async joinChallenge(participantData: InsertChallengeParticipant): Promise<ChallengeParticipant> {
    const [result] = await db.insert(challengeParticipants).values(participantData).returning();
    return result;
  }

  async getChallengeProgress(userId: string, challengeId: string): Promise<ChallengeParticipant | undefined> {
    const [result] = await db
      .select()
      .from(challengeParticipants)
      .where(
        and(
          eq(challengeParticipants.userId, userId),
          eq(challengeParticipants.challengeId, challengeId)
        )
      );
    return result;
  }

  async updateChallengeProgress(userId: string, challengeId: string, progress: number): Promise<void> {
    await db
      .update(challengeParticipants)
      .set({ currentProgress: progress })
      .where(
        and(
          eq(challengeParticipants.userId, userId),
          eq(challengeParticipants.challengeId, challengeId)
        )
      );
  }

  // Friends
  async createFriendship(friendship: InsertFriendship): Promise<Friendship> {
    const [result] = await db.insert(friendships).values(friendship).returning();
    return result;
  }

  async getFriends(userId: string): Promise<User[]> {
    const friendshipResults = await db
      .select()
      .from(friendships)
      .where(
        and(
          eq(friendships.status, "accepted"),
          sql`(${friendships.requesterId} = ${userId} OR ${friendships.addresseeId} = ${userId})`
        )
      );

    const friendIds = friendshipResults.map((f: any) => 
      f.requesterId === userId ? f.addresseeId : f.requesterId
    );

    if (friendIds.length === 0) return [];

    return await db
      .select()
      .from(users)
      .where(sql`${users.id} IN (${sql.join(friendIds.map((id: any) => sql`${id}`), sql`, `)})`);
  }

  async getFriendActivity(userId: string, limit = 10): Promise<any[]> {
    // Get friend IDs first
    const friends = await this.getFriends(userId);
    const friendIds = friends.map(f => f.id);

    if (friendIds.length === 0) return [];

    // Get recent activities from friends
    const recentActivities = await db
      .select({
        id: activities.id,
        activityType: activities.activityType,
        duration: activities.duration,
        createdAt: activities.createdAt,
        userName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        userProfileImage: users.profileImageUrl,
      })
      .from(activities)
      .innerJoin(users, eq(activities.userId, users.id))
      .where(sql`${activities.userId} IN (${sql.join(friendIds.map(id => sql`${id}`), sql`, `)})`)
      .orderBy(desc(activities.createdAt))
      .limit(limit);

    return recentActivities;
  }

  // EMR data
  async createEmrData(data: InsertEmrData): Promise<EmrData> {
    const [result] = await db.insert(emrData).values(data).returning();
    return result;
  }

  async getEmrData(userId: string): Promise<EmrData[]> {
    return await db
      .select()
      .from(emrData)
      .where(eq(emrData.userId, userId))
      .orderBy(desc(emrData.createdAt));
  }

  // Daily surveys
  async createDailySurvey(survey: InsertDailySurvey): Promise<DailySurvey> {
    const [result] = await db.insert(dailySurveys).values(survey).returning();
    return result;
  }

  async getSurveyStatus(userId: string, date: string): Promise<DailySurvey | undefined> {
    const [result] = await db
      .select()
      .from(dailySurveys)
      .where(
        and(
          eq(dailySurveys.userId, userId),
          eq(dailySurveys.date, date)
        )
      );
    return result;
  }

  // Notifications
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [result] = await db.insert(notifications).values(notification).returning();
    return result;
  }

  async getNotifications(userId: string, limit = 20): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  // Nutrition notification preferences
  async getNutritionNotificationPreferences(userId: string): Promise<NutritionNotificationPreferences | undefined> {
    const [result] = await db
      .select()
      .from(nutritionNotificationPreferences)
      .where(eq(nutritionNotificationPreferences.userId, userId));
    return result;
  }

  async upsertNutritionNotificationPreferences(userId: string, preferences: Partial<InsertNutritionNotificationPreferences>): Promise<NutritionNotificationPreferences> {
    const [result] = await db
      .insert(nutritionNotificationPreferences)
      .values({ userId, ...preferences })
      .onConflictDoUpdate({
        target: nutritionNotificationPreferences.userId,
        set: preferences,
      })
      .returning();
    return result;
  }

  // Wellness feedback and recent mood entries
  async getRecentMoodEntry(userId: string): Promise<MoodEntry | undefined> {
    const [result] = await db
      .select()
      .from(moodEntries)
      .where(eq(moodEntries.userId, userId))
      .orderBy(desc(moodEntries.timestamp))
      .limit(1);
    return result;
  }

  async createWellnessFeedback(feedback: any): Promise<any> {
    // For now, we'll store feedback in a simple format 
    // In a real implementation, you'd have a dedicated wellnessFeedback table
    return {
      id: `feedback_${Date.now()}`,
      ...feedback,
      createdAt: new Date()
    };
  }
}

export const storage = new DatabaseStorage();
