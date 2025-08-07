import express from "express";
import path from "path";
import { createServer } from "http";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple Node.js server for Wellseen
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve static files from client build (if available)
const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientBuildPath));

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Wellseen API is running',
    timestamp: new Date().toISOString()
  });
});

// Simple check-in endpoint (without Supabase dependency)
app.post('/api/check-in', async (req, res) => {
  try {
    const { user_id, mood, notes } = req.body;
    
    if (!mood) {
      return res.status(400).json({ error: "Mood is required" });
    }

    const moodFeedback = {
      'happy': 'happy',
      'neutral': 'neutral', 
      'sad': 'sad',
      'angry': 'angry',
      'tired': 'tired'
    };

    const feedbackMessage = `You're feeling ${moodFeedback[mood] || mood} today. You're seen. ❤️`;

    // Log the check-in (in production, this would go to a database)
    console.log('Check-in received:', { user_id, mood, notes, timestamp: new Date().toISOString() });

    res.json({ 
      success: true,
      user_id,
      mood,
      message: feedbackMessage,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error in check-in:", error);
    res.status(500).json({ error: "Failed to process check-in" });
  }
});

// Wellness suggestions endpoint  
app.post('/api/wellness-suggestions', async (req, res) => {
  try {
    const { mood } = req.body;
    
    if (!mood) {
      return res.status(400).json({ error: "Mood is required" });
    }

    // Simple suggestions based on mood (without OpenAI dependency)
    const suggestions = {
      happy: {
        title: "Gratitude Practice",
        description: "Since you're feeling good, take a moment to write down three things you're grateful for today.",
        type: "reflection"
      },
      neutral: {
        title: "Gentle Movement", 
        description: "Try a 5-minute walk or some light stretching to energize your day.",
        type: "movement"
      },
      sad: {
        title: "Self-Compassion Break",
        description: "Be kind to yourself. Take three deep breaths and remind yourself that it's okay to feel this way.",
        type: "breathing"
      },
      angry: {
        title: "Release Tension",
        description: "Try the 4-7-8 breathing technique: breathe in for 4, hold for 7, exhale for 8.",
        type: "breathing"
      },
      tired: {
        title: "Rest & Recharge",
        description: "Honor your body's need for rest. Consider a short 10-minute break or power nap.",
        type: "reflection"
      },
      anxious: {
        title: "Ground Yourself",
        description: "Use the 5-4-3-2-1 technique: name 5 things you see, 4 things you can touch, 3 things you hear, 2 things you smell, 1 thing you taste.",
        type: "breathing"
      },
      stressed: {
        title: "Progressive Relaxation",
        description: "Tense and release each muscle group starting from your toes up to your head. Hold for 5 seconds, then release.",
        type: "movement"
      },
      overwhelmed: {
        title: "One Thing at a Time",
        description: "Write down everything on your mind, then choose just one small task to focus on right now.",
        type: "reflection"
      }
    };

    const suggestion = suggestions[mood] || suggestions.neutral;

    res.json(suggestion);
  } catch (error) {
    console.error("Error generating suggestion:", error);
    res.status(500).json({ error: "Failed to generate suggestion" });
  }
});

// Catch-all handler for client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).send('Wellseen app not found. Please build the client first.');
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ message: "Internal Server Error" });
});

// Start server
const port = parseInt(process.env.PORT || '3000', 10);
const server = createServer(app);

server.listen(port, '0.0.0.0', () => {
  console.log(`🌱 Wellseen API server running on port ${port}`);
  console.log(`📱 Visit: http://localhost:${port}`);
  console.log(`🔗 API Health: http://localhost:${port}/api/health`);
});

export default app;