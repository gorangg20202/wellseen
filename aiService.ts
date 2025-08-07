import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface NutritionAnalysis {
  foodDescription: string;
  calories: number;
  protein: number;
  carbs: number;
  fiber: number;
  fat: number;
  confidence: number;
}

export interface WellnessSuggestion {
  suggestion: string;
  category: "exercise" | "breathing" | "nutrition" | "mood" | "sleep";
  priority: "low" | "medium" | "high";
  reasoning: string;
}

export class AIService {
  async analyzeNutritionFromImage(base64Image: string): Promise<NutritionAnalysis> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a nutrition expert. Analyze the food image and provide detailed nutritional information. 
            Respond with JSON in this exact format: {
              "foodDescription": "string - brief description of the food",
              "calories": number,
              "protein": number,
              "carbs": number,
              "fiber": number,
              "fat": number,
              "confidence": number (0-1)
            }`,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this food image and provide nutritional information."
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              }
            ],
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 500,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        foodDescription: result.foodDescription || "Unknown food",
        calories: Math.max(0, result.calories || 0),
        protein: Math.max(0, result.protein || 0),
        carbs: Math.max(0, result.carbs || 0),
        fiber: Math.max(0, result.fiber || 0),
        fat: Math.max(0, result.fat || 0),
        confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      };
    } catch (error) {
      console.error("Error analyzing nutrition from image:", error);
      throw new Error("Failed to analyze nutrition from image");
    }
  }

  async generateWellnessSuggestion(userContext: {
    recentMoods: string[];
    activityLevel: "low" | "medium" | "high";
    sleepQuality: "poor" | "fair" | "good";
    stressLevel: "low" | "medium" | "high";
    timeOfDay: "morning" | "afternoon" | "evening";
  }): Promise<WellnessSuggestion> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a wellness expert providing personalized health suggestions. 
            Based on the user context, provide ONE specific, actionable wellness suggestion.
            Respond with JSON in this exact format: {
              "suggestion": "string - specific actionable suggestion",
              "category": "exercise" | "breathing" | "nutrition" | "mood" | "sleep",
              "priority": "low" | "medium" | "high",
              "reasoning": "string - brief explanation why this suggestion is helpful"
            }`,
          },
          {
            role: "user",
            content: `Generate a wellness suggestion based on this user context:
            - Recent moods: ${userContext.recentMoods.join(', ')}
            - Activity level: ${userContext.activityLevel}
            - Sleep quality: ${userContext.sleepQuality}
            - Stress level: ${userContext.stressLevel}
            - Time of day: ${userContext.timeOfDay}
            
            Provide a specific, actionable suggestion that would help improve their wellbeing.`,
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 300,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        suggestion: result.suggestion || "Take a few deep breaths and stay hydrated.",
        category: result.category || "breathing",
        priority: result.priority || "medium",
        reasoning: result.reasoning || "General wellness benefit",
      };
    } catch (error) {
      console.error("Error generating wellness suggestion:", error);
      throw new Error("Failed to generate wellness suggestion");
    }
  }

  async analyzeMoodPatterns(moodHistory: Array<{
    mood: string;
    createdAt: Date;
  }>): Promise<{
    trend: "improving" | "declining" | "stable";
    insights: string[];
    recommendations: string[];
  }> {
    try {
      const moodData = moodHistory.map(entry => ({
        mood: entry.mood,
        date: entry.createdAt.toISOString().split('T')[0]
      }));

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a mental health analyst. Analyze mood patterns and provide insights.
            Respond with JSON in this exact format: {
              "trend": "improving" | "declining" | "stable",
              "insights": ["string array of key insights"],
              "recommendations": ["string array of actionable recommendations"]
            }`,
          },
          {
            role: "user",
            content: `Analyze these mood patterns: ${JSON.stringify(moodData)}
            
            Provide trend analysis, key insights, and actionable recommendations for improving mood patterns.`,
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 500,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        trend: result.trend || "stable",
        insights: result.insights || ["Insufficient data for detailed analysis"],
        recommendations: result.recommendations || ["Continue regular mood tracking"],
      };
    } catch (error) {
      console.error("Error analyzing mood patterns:", error);
      throw new Error("Failed to analyze mood patterns");
    }
  }
}

export const aiService = new AIService();
