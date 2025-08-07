import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { supabaseStorage } from "./supabaseStorage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { analyzeSentiment, generatePersonalizedSuggestion } from "./sentimentService";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { aiService } from "./aiService";
import { 
  insertHealthMetricSchema,
  insertMoodEntrySchema,
  insertNutritionEntrySchema,
  insertMedicationSchema,
  insertMedicationLogSchema,
  insertActivitySchema,
  insertWellnessSuggestionSchema,
  insertChallengeParticipantSchema,
  insertFriendshipSchema,
  insertEmrDataSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Supabase connection test endpoint
  app.get("/api/supabase/test", async (req, res) => {
    try {
      const isConnected = await supabaseStorage.testTables();
      res.json({ 
        connected: isConnected,
        message: isConnected ? "Supabase tables accessible" : "Supabase tables not accessible"
      });
    } catch (error) {
      console.error("Supabase test error:", error);
      res.status(500).json({ 
        connected: false, 
        message: "Supabase connection failed",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Wellness suggestion endpoint (guest-friendly)
  app.post("/api/wellness-suggestions", async (req, res) => {
    try {
      const { mood, notes, symptoms } = req.body;
      
      if (!mood) {
        return res.status(400).json({ error: "Mood is required" });
      }

      let sentimentAnalysis;
      if (notes && notes.trim()) {
        sentimentAnalysis = await analyzeSentiment(notes.trim());
      }

      const suggestion = await generatePersonalizedSuggestion(
        mood,
        sentimentAnalysis,
        notes,
        symptoms
      );

      res.json(suggestion);
    } catch (error) {
      console.error("Error generating wellness suggestion:", error);
      res.status(500).json({ error: "Failed to generate suggestion" });
    }
  });

  // Daily check-in endpoint (enhanced with Supabase)
  app.post("/api/check-in", async (req, res) => {
    try {
      const { user_id, mood, notes, symptoms } = req.body;
      
      if (!mood) {
        return res.status(400).json({ error: "Mood is required" });
      }

      const userId = user_id || 'anonymous-user';

      // Create mood entry in Supabase with user creation
      try {
        console.log("🔄 Starting check-in process for user:", userId);
        
        // Ensure user exists first
        let user = await supabaseStorage.getUser(userId);
        console.log("👤 User lookup result:", user ? "found" : "not found");
        
        if (!user) {
          // Create user if doesn't exist
          console.log("🆕 Creating new user:", userId);
          user = await supabaseStorage.upsertUser({
            id: userId,
            email: null,
            firstName: null,
            lastName: null,
            profileImageUrl: null
          });
          console.log("✓ User created successfully:", user.id);
        }

        console.log("💭 Creating mood entry for user:", userId);
        const moodEntry = await supabaseStorage.createMoodEntry({
          userId: userId,
          mood,
          notes: notes || null,
          symptoms: symptoms || []
        });
        
        console.log("✅ Mood entry created successfully with ID:", moodEntry.id);

        const moodFeedback: Record<string, string> = {
          'happy': 'happy',
          'neutral': 'neutral',
          'sad': 'sad',
          'angry': 'angry',
          'tired': 'tired',
          'anxious': 'anxious',
          'stressed': 'stressed',
          'overwhelmed': 'overwhelmed'
        };

        const feedbackMessage = `You're feeling ${moodFeedback[mood] || mood} today. You're seen. ❤️`;

        res.json({ 
          success: true,
          data: moodEntry,
          message: "Check-in recorded",
          mood,
          feedback: feedbackMessage
        });
      } catch (supabaseError) {
        console.error("Supabase error, falling back to simple response:", supabaseError);
        // Fallback to simple response if Supabase fails
        const feedbackMessage = `You're feeling ${mood} today. You're seen. ❤️`;
        res.json({ 
          success: true,
          mood,
          message: feedbackMessage 
        });
      }
    } catch (error) {
      console.error("Error in check-in:", error);
      res.status(500).json({ error: "Failed to process check-in" });
    }
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Health metrics routes
  app.post('/api/health-metrics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertHealthMetricSchema.parse({ ...req.body, userId });
      const metric = await storage.createHealthMetric(validatedData);
      res.json(metric);
    } catch (error) {
      console.error("Error creating health metric:", error);
      res.status(500).json({ message: "Failed to create health metric" });
    }
  });

  app.get('/api/health-metrics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const metrics = await storage.getHealthMetrics(userId);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching health metrics:", error);
      res.status(500).json({ message: "Failed to fetch health metrics" });
    }
  });

  app.get('/api/health-metrics/latest', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const metric = await storage.getLatestHealthMetric(userId);
      res.json(metric || null);
    } catch (error) {
      console.error("Error fetching latest health metric:", error);
      res.status(500).json({ message: "Failed to fetch latest health metric" });
    }
  });

  // Mood tracking routes
  app.post('/api/mood-entries', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMoodEntrySchema.parse({ ...req.body, userId });
      const entry = await storage.createMoodEntry(validatedData);
      res.json(entry);
    } catch (error) {
      console.error("Error creating mood entry:", error);
      res.status(500).json({ message: "Failed to create mood entry" });
    }
  });

  app.get('/api/mood-entries', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getMoodEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching mood entries:", error);
      res.status(500).json({ message: "Failed to fetch mood entries" });
    }
  });

  app.get('/api/mood-entries/latest', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entry = await storage.getLatestMoodEntry(userId);
      res.json(entry || null);
    } catch (error) {
      console.error("Error fetching latest mood entry:", error);
      res.status(500).json({ message: "Failed to fetch latest mood entry" });
    }
  });

  // Nutrition tracking routes
  app.post('/api/nutrition-entries', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertNutritionEntrySchema.parse({ ...req.body, userId });
      const entry = await storage.createNutritionEntry(validatedData);
      res.json(entry);
    } catch (error) {
      console.error("Error creating nutrition entry:", error);
      res.status(500).json({ message: "Failed to create nutrition entry" });
    }
  });

  app.get('/api/nutrition-entries', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const date = req.query.date as string;
      const entries = await storage.getNutritionEntries(userId, date);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching nutrition entries:", error);
      res.status(500).json({ message: "Failed to fetch nutrition entries" });
    }
  });

  app.get('/api/nutrition-summary/:date', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date } = req.params;
      const summary = await storage.getDailyNutritionSummary(userId, date);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching nutrition summary:", error);
      res.status(500).json({ message: "Failed to fetch nutrition summary" });
    }
  });

  // AI nutrition analysis route
  app.post('/api/analyze-nutrition', isAuthenticated, async (req: any, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ message: "Image data is required" });
      }

      const analysis = await aiService.analyzeNutritionFromImage(imageBase64);
      res.json(analysis);
    } catch (error) {
      console.error("Error analyzing nutrition:", error);
      res.status(500).json({ message: "Failed to analyze nutrition" });
    }
  });

  // Medication routes
  app.post('/api/medications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMedicationSchema.parse({ ...req.body, userId });
      const medication = await storage.createMedication(validatedData);
      res.json(medication);
    } catch (error) {
      console.error("Error creating medication:", error);
      res.status(500).json({ message: "Failed to create medication" });
    }
  });

  app.get('/api/medications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const medications = await storage.getMedications(userId);
      res.json(medications);
    } catch (error) {
      console.error("Error fetching medications:", error);
      res.status(500).json({ message: "Failed to fetch medications" });
    }
  });

  app.post('/api/medication-logs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMedicationLogSchema.parse({ ...req.body, userId });
      const log = await storage.createMedicationLog(validatedData);
      res.json(log);
    } catch (error) {
      console.error("Error creating medication log:", error);
      res.status(500).json({ message: "Failed to create medication log" });
    }
  });

  // Activity routes
  app.post('/api/activities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertActivitySchema.parse({ ...req.body, userId });
      const activity = await storage.createActivity(validatedData);
      res.json(activity);
    } catch (error) {
      console.error("Error creating activity:", error);
      res.status(500).json({ message: "Failed to create activity" });
    }
  });

  app.get('/api/activities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const activities = await storage.getActivities(userId);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Wellness suggestions routes
  app.get('/api/wellness-suggestions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const suggestions = await storage.getWellnessSuggestions(userId);
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching wellness suggestions:", error);
      res.status(500).json({ message: "Failed to fetch wellness suggestions" });
    }
  });

  app.post('/api/wellness-suggestions/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user context for AI analysis
      const recentMoods = await storage.getMoodEntries(userId, 7);
      const latestMetric = await storage.getLatestHealthMetric(userId);
      
      const userContext = {
        recentMoods: recentMoods.map(m => m.mood),
        activityLevel: latestMetric?.activeMinutes 
          ? (latestMetric.activeMinutes > 30 ? "high" : latestMetric.activeMinutes > 10 ? "medium" : "low")
          : "medium",
        sleepQuality: latestMetric?.sleepHours 
          ? (parseFloat(latestMetric.sleepHours) >= 7 ? "good" : parseFloat(latestMetric.sleepHours) >= 5 ? "fair" : "poor")
          : "fair",
        stressLevel: "medium", // Could be derived from mood patterns
        timeOfDay: new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"
      } as const;

      const aiSuggestion = await aiService.generateWellnessSuggestion(userContext);
      
      const suggestionData = insertWellnessSuggestionSchema.parse({
        userId,
        suggestion: aiSuggestion.suggestion,
        category: aiSuggestion.category,
        priority: aiSuggestion.priority,
      });

      const suggestion = await storage.createWellnessSuggestion(suggestionData);
      res.json({ ...suggestion, reasoning: aiSuggestion.reasoning });
    } catch (error) {
      console.error("Error generating wellness suggestion:", error);
      res.status(500).json({ message: "Failed to generate wellness suggestion" });
    }
  });

  app.put('/api/wellness-suggestions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const suggestion = await storage.updateWellnessSuggestion(id, updates);
      res.json(suggestion);
    } catch (error) {
      console.error("Error updating wellness suggestion:", error);
      res.status(500).json({ message: "Failed to update wellness suggestion" });
    }
  });

  // Challenge routes
  app.get('/api/challenges', isAuthenticated, async (req: any, res) => {
    try {
      const challenges = await storage.getActiveChallenges();
      res.json(challenges);
    } catch (error) {
      console.error("Error fetching challenges:", error);
      res.status(500).json({ message: "Failed to fetch challenges" });
    }
  });

  app.post('/api/challenges/:challengeId/join', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { challengeId } = req.params;
      
      const participantData = insertChallengeParticipantSchema.parse({
        challengeId,
        userId,
        currentProgress: 0,
      });

      const participant = await storage.joinChallenge(participantData);
      res.json(participant);
    } catch (error) {
      console.error("Error joining challenge:", error);
      res.status(500).json({ message: "Failed to join challenge" });
    }
  });

  // Friend routes
  app.get('/api/friends', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const friends = await storage.getFriends(userId);
      res.json(friends);
    } catch (error) {
      console.error("Error fetching friends:", error);
      res.status(500).json({ message: "Failed to fetch friends" });
    }
  });

  app.get('/api/friends/activity', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const activity = await storage.getFriendActivity(userId);
      res.json(activity);
    } catch (error) {
      console.error("Error fetching friend activity:", error);
      res.status(500).json({ message: "Failed to fetch friend activity" });
    }
  });

  // Object storage routes for nutrition images
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", isAuthenticated, async (req: any, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  app.put("/api/nutrition-images", isAuthenticated, async (req: any, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    const userId = req.user?.claims?.sub;

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.imageURL,
        {
          owner: userId,
          visibility: "private", // Nutrition images should be private
        },
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error setting nutrition image:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Dashboard summary route
  app.get('/api/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const today = new Date().toISOString().split('T')[0];

      const [
        latestMetric,
        latestMood,
        nutritionSummary,
        medications,
        suggestions,
        activities
      ] = await Promise.all([
        storage.getLatestHealthMetric(userId),
        storage.getLatestMoodEntry(userId),
        storage.getDailyNutritionSummary(userId, today),
        storage.getMedications(userId),
        storage.getWellnessSuggestions(userId),
        storage.getActivities(userId, 3)
      ]);

      res.json({
        healthMetrics: latestMetric,
        mood: latestMood,
        nutrition: nutritionSummary,
        medications,
        suggestions,
        recentActivities: activities
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Daily survey routes
  app.get('/api/survey/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const today = new Date().toISOString().split('T')[0];
      const survey = await storage.getSurveyStatus(userId, today);
      res.json({ completed: !!survey });
    } catch (error) {
      console.error("Error checking survey status:", error);
      res.status(500).json({ message: "Failed to check survey status" });
    }
  });

  app.post('/api/survey/complete', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date } = req.body;
      const survey = await storage.createDailySurvey({ userId, date });
      res.json(survey);
    } catch (error) {
      console.error("Error completing survey:", error);
      res.status(500).json({ message: "Failed to complete survey" });
    }
  });

  // Notification routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.put('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationAsRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Nutrition notification preference routes
  app.get('/api/nutrition-notifications/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await storage.getNutritionNotificationPreferences(userId);
      res.json(preferences || {
        breakfastTime: "08:00",
        lunchTime: "12:00", 
        dinnerTime: "18:00",
        enableNotifications: true,
        reminderMinutes: 30
      });
    } catch (error) {
      console.error("Error fetching nutrition notification preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  app.put('/api/nutrition-notifications/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await storage.upsertNutritionNotificationPreferences(userId, req.body);
      res.json(preferences);
    } catch (error) {
      console.error("Error updating nutrition notification preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // Create nutrition notifications for a user
  app.post('/api/nutrition-notifications/schedule', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await storage.getNutritionNotificationPreferences(userId);
      
      if (!preferences || !preferences.enableNotifications) {
        return res.json({ message: "Notifications are disabled" });
      }

      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const notifications = [];

      // Schedule breakfast notification
      const breakfastTime = new Date(`${tomorrow.toDateString()} ${preferences.breakfastTime}`);
      notifications.push(await storage.createNotification({
        userId,
        type: "nutrition",
        title: "Time for Breakfast! 🍳",
        message: "Don't forget to log your breakfast. Take a photo and let AI analyze your nutrition!",
        scheduledFor: breakfastTime,
      }));

      // Schedule lunch notification  
      const lunchTime = new Date(`${tomorrow.toDateString()} ${preferences.lunchTime}`);
      notifications.push(await storage.createNotification({
        userId,
        type: "nutrition", 
        title: "Lunch Time! 🥗",
        message: "Time to fuel your afternoon. Snap a photo of your lunch for nutrition tracking!",
        scheduledFor: lunchTime,
      }));

      // Schedule dinner notification
      const dinnerTime = new Date(`${tomorrow.toDateString()} ${preferences.dinnerTime}`);
      notifications.push(await storage.createNotification({
        userId,
        type: "nutrition",
        title: "Dinner Time! 🍽️", 
        message: "End your day with a healthy meal. Log your dinner to complete your nutrition tracking!",
        scheduledFor: dinnerTime,
      }));

      res.json({ notifications, scheduled: notifications.length });
    } catch (error) {
      console.error("Error scheduling nutrition notifications:", error);
      res.status(500).json({ message: "Failed to schedule notifications" });
    }
  });

  // Wellness Suggestion API endpoints
  app.get('/api/wellness-suggestion', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user's latest mood entry to personalize suggestions
      const recentMoodEntry = await storage.getRecentMoodEntry(userId);
      const mood = recentMoodEntry?.mood || 'neutral';
      
      // AI-powered wellness suggestions based on mood
      const suggestions = {
        'very-happy': {
          id: 'happy-gratitude',
          title: 'Gratitude Practice',
          description: 'Since you\'re feeling great, let\'s amplify those positive feelings with a gratitude practice.',
          steps: [
            'Find a comfortable, quiet space',
            'Think of 3 specific things you\'re grateful for today',
            'Write them down or say them out loud',
            'Focus on why each one makes you feel good',
            'Take a moment to appreciate this positive energy'
          ]
        },
        'happy': {
          id: 'happy-movement',
          title: 'Energizing Movement',
          description: 'Channel your positive energy into some light movement to boost your mood even more.',
          steps: [
            'Put on your favorite upbeat music',
            'Do 10 jumping jacks or dance for 2 minutes',
            'Take 5 deep breaths',
            'Stretch your arms overhead',
            'Smile and celebrate how good you feel!'
          ]
        },
        'neutral': {
          id: 'neutral-mindfulness',
          title: 'Mindful Moment',
          description: 'Take a moment to center yourself and connect with the present.',
          steps: [
            'Sit comfortably and close your eyes',
            'Notice 3 things you can hear right now',
            'Notice 3 things you can feel (temperature, textures)',
            'Take 5 slow, deep breaths',
            'Open your eyes and notice how you feel'
          ]
        },
        'sad': {
          id: 'sad-selfcare',
          title: 'Gentle Self-Care',
          description: 'Be kind to yourself right now. Here\'s a gentle practice to help you through this moment.',
          steps: [
            'Make yourself a warm drink (tea, cocoa, or water)',
            'Find a cozy spot to sit',
            'Place one hand on your heart, one on your belly',
            'Breathe slowly and tell yourself: "This feeling will pass"',
            'Do something small that brings you comfort'
          ]
        },
        'very-sad': {
          id: 'sad-support',
          title: 'Breathing for Calm',
          description: 'When we\'re feeling low, gentle breathing can help regulate our nervous system.',
          steps: [
            'Find a safe, comfortable place to sit or lie down',
            'Breathe in slowly for 4 counts',
            'Hold your breath gently for 4 counts',
            'Exhale slowly for 6 counts',
            'Repeat 5-10 times',
            'Remember: you\'re not alone, and this feeling will pass'
          ]
        }
      };
      
      const suggestion = suggestions[mood as keyof typeof suggestions] || suggestions.neutral;
      res.json(suggestion);
    } catch (error) {
      console.error("Error generating wellness suggestion:", error);
      res.status(500).json({ message: "Failed to generate wellness suggestion" });
    }
  });

  // Wellness Feedback endpoint
  app.post('/api/wellness-feedback', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { suggestionId, helpful } = req.body;
      
      if (!suggestionId || typeof helpful !== 'boolean') {
        return res.status(400).json({ message: "Missing required fields: suggestionId and helpful" });
      }
      
      // Store feedback for improving suggestions
      const feedback = await storage.createWellnessFeedback({
        userId,
        suggestionId,
        helpful,
        timestamp: new Date()
      });
      
      res.json({ message: "Feedback recorded successfully", feedback });
    } catch (error) {
      console.error("Error recording wellness feedback:", error);
      res.status(500).json({ message: "Failed to record feedback" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
