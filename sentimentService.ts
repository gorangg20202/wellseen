import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface SentimentAnalysis {
  score: number; // -1 to 1, where -1 is very negative, 0 is neutral, 1 is very positive
  emotions: string[]; // primary emotions detected
  intensity: 'low' | 'medium' | 'high';
  keywords: string[]; // key topics/themes mentioned
}

export async function analyzeSentiment(text: string): Promise<SentimentAnalysis> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a sentiment analysis expert. Analyze the text for emotional content and provide structured insights. 
          
          Respond with JSON in exactly this format:
          {
            "score": number between -1 and 1,
            "emotions": array of strings (primary emotions like "anxious", "hopeful", "frustrated", "grateful"),
            "intensity": "low" | "medium" | "high",
            "keywords": array of key topics/themes mentioned
          }
          
          Score guidelines:
          - -1 to -0.6: Very negative (severe distress, despair, anger)
          - -0.5 to -0.2: Somewhat negative (mild sadness, stress, worry)
          - -0.1 to 0.1: Neutral (balanced, matter-of-fact)
          - 0.2 to 0.5: Somewhat positive (content, hopeful, calm)
          - 0.6 to 1: Very positive (joyful, excited, grateful)
          
          Focus on overall emotional tone, not just positive/negative words.`
        },
        {
          role: "user",
          content: text,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      score: Math.max(-1, Math.min(1, result.score || 0)),
      emotions: Array.isArray(result.emotions) ? result.emotions : [],
      intensity: ['low', 'medium', 'high'].includes(result.intensity) ? result.intensity : 'medium',
      keywords: Array.isArray(result.keywords) ? result.keywords : [],
    };
  } catch (error) {
    console.error("Failed to analyze sentiment:", error);
    // Return neutral analysis if API fails
    return {
      score: 0,
      emotions: [],
      intensity: 'medium',
      keywords: [],
    };
  }
}

export interface WellnessSuggestion {
  title: string;
  description: string;
  steps: string[];
  category: 'breathing' | 'movement' | 'mindfulness' | 'self-care' | 'reflection' | 'gratitude';
  duration: string;
  reasoning?: string;
}

export async function generatePersonalizedSuggestion(
  mood: string,
  sentimentAnalysis?: SentimentAnalysis,
  notes?: string,
  symptoms?: string
): Promise<WellnessSuggestion> {
  try {
    const contextPrompt = `Generate a personalized wellness suggestion for someone who:
    - Selected mood: ${mood}
    ${sentimentAnalysis ? `- Sentiment analysis: score ${sentimentAnalysis.score}, emotions: ${sentimentAnalysis.emotions.join(', ')}, intensity: ${sentimentAnalysis.intensity}` : ''}
    ${notes ? `- Shared these thoughts: "${notes}"` : ''}
    ${symptoms ? `- Experiencing these symptoms: "${symptoms}"` : ''}
    
    Create a practical, actionable wellness suggestion that addresses their specific emotional state AND any physical symptoms they mentioned. If they have physical symptoms, prioritize suggestions that can help with both mental and physical wellbeing. 
    
    Respond with JSON in exactly this format:
    {
      "title": "Short, engaging title for the practice",
      "description": "Brief explanation of why this practice will help",
      "steps": ["Step 1", "Step 2", "Step 3", "etc"],
      "category": "breathing" | "movement" | "mindfulness" | "self-care" | "reflection" | "gratitude",
      "duration": "5-10 minutes" or similar,
      "reasoning": "Brief explanation of why this was chosen based on their input"
    }
    
    Guidelines:
    - Make it specific to their emotional state, concerns, and any physical symptoms
    - Keep steps simple and actionable (3-6 steps)
    - Choose appropriate duration (5-20 minutes typically)
    - If they mentioned specific symptoms (pain, headaches, fatigue, sleep issues), include practices that address those
    - If they mentioned stress symptoms, include stress-relief techniques
    - If they have physical symptoms, consider gentle movement, breathing, or relaxation techniques
    - If sentiment is very negative, focus on gentle, supportive practices
    - If sentiment is positive, focus on amplifying or maintaining the good feelings
    - Use their own words/themes when possible
    - Be compassionate and understanding about both emotional and physical challenges`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a compassionate wellness coach who creates personalized, practical suggestions for mental and emotional wellbeing. Focus on evidence-based practices that are easy to follow."
        },
        {
          role: "user",
          content: contextPrompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      title: result.title || 'Mindful Moment',
      description: result.description || 'Take a moment to center yourself',
      steps: Array.isArray(result.steps) ? result.steps : ['Take a deep breath', 'Notice how you feel', 'Be kind to yourself'],
      category: ['breathing', 'movement', 'mindfulness', 'self-care', 'reflection', 'gratitude'].includes(result.category) 
        ? result.category : 'mindfulness',
      duration: result.duration || '5-10 minutes',
      reasoning: result.reasoning,
    };
  } catch (error) {
    console.error("Failed to generate personalized suggestion:", error);
    
    // Fallback to mood-based suggestions
    const fallbackSuggestions: Record<string, WellnessSuggestion> = {
      'very-happy': {
        title: 'Gratitude Practice',
        description: 'Amplify your positive feelings with gratitude',
        steps: [
          'Find a comfortable space',
          'Think of 3 things you\'re grateful for today',
          'Write them down or say them aloud',
          'Focus on why each makes you feel good',
          'Take a moment to appreciate this energy'
        ],
        category: 'gratitude',
        duration: '5-10 minutes'
      },
      'happy': {
        title: 'Energizing Movement',
        description: 'Channel your positive energy into movement',
        steps: [
          'Put on upbeat music',
          'Do 10 jumping jacks or dance for 2 minutes',
          'Take 5 deep breaths',
          'Stretch your arms overhead',
          'Celebrate how good you feel'
        ],
        category: 'movement',
        duration: '5-10 minutes'
      },
      'neutral': {
        title: 'Mindful Check-In',
        description: 'Connect with the present moment',
        steps: [
          'Sit comfortably and close your eyes',
          'Notice 3 things you can hear',
          'Notice 3 things you can feel',
          'Take 5 slow, deep breaths',
          'Open your eyes and notice how you feel'
        ],
        category: 'mindfulness',
        duration: '5-10 minutes'
      },
      'sad': {
        title: 'Gentle Self-Care',
        description: 'Be kind to yourself in this moment',
        steps: [
          'Make a warm drink',
          'Find a cozy spot',
          'Place hands on heart and belly',
          'Breathe slowly and tell yourself "This will pass"',
          'Do something small that brings comfort'
        ],
        category: 'self-care',
        duration: '10-15 minutes'
      },
      'very-sad': {
        title: 'Calming Breath Practice',
        description: 'Gentle breathing to soothe your nervous system',
        steps: [
          'Find a safe, comfortable place',
          'Breathe in slowly for 4 counts',
          'Hold gently for 4 counts',
          'Exhale slowly for 6 counts',
          'Repeat 5-10 times',
          'Remember: you\'re not alone'
        ],
        category: 'breathing',
        duration: '10-15 minutes'
      }
    };
    
    return fallbackSuggestions[mood] || fallbackSuggestions.neutral;
  }
}