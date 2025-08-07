-- Wellseen Supabase Database Schema
-- Run these SQL commands in your Supabase SQL editor to create the required tables

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (for Replit Auth integration)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR UNIQUE,
  first_name VARCHAR,
  last_name VARCHAR,
  profile_image_url VARCHAR,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Mood entries table (core Wellseen feature)
CREATE TABLE IF NOT EXISTS mood_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id VARCHAR NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mood VARCHAR NOT NULL CHECK (mood IN ('happy', 'neutral', 'sad', 'angry', 'tired', 'anxious', 'stressed', 'overwhelmed')),
  notes TEXT,
  symptoms TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Wellness suggestions table (AI-powered suggestions)
CREATE TABLE IF NOT EXISTS wellness_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id VARCHAR NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  suggestion_type VARCHAR NOT NULL CHECK (suggestion_type IN ('breathing', 'movement', 'nutrition', 'reflection')),
  title VARCHAR NOT NULL,
  description TEXT NOT NULL,
  ai_reasoning TEXT,
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions table (for Replit Auth)
CREATE TABLE IF NOT EXISTS sessions (
  sid VARCHAR PRIMARY KEY,
  sess JSONB NOT NULL,
  expire TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_mood_entries_user_id ON mood_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_mood_entries_created_at ON mood_entries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wellness_suggestions_user_id ON wellness_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_wellness_suggestions_completed ON wellness_suggestions(is_completed);
CREATE INDEX IF NOT EXISTS idx_sessions_expire ON sessions(expire);

-- Enable Row Level Security (RLS) and create policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;  
ALTER TABLE wellness_suggestions ENABLE ROW LEVEL SECURITY;

-- Create permissive policies for development (you may want to restrict these later)
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on mood_entries" ON mood_entries FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on wellness_suggestions" ON wellness_suggestions FOR ALL USING (true) WITH CHECK (true);

-- Insert sample wellness suggestion templates for testing
INSERT INTO wellness_suggestions (user_id, suggestion_type, title, description, ai_reasoning) 
VALUES 
  ('sample-user-id', 'breathing', 'Deep Breathing Exercise', 'Take 5 deep breaths, inhaling for 4 counts and exhaling for 6 counts. This activates your parasympathetic nervous system.', 'Breathing exercises help regulate the nervous system and reduce stress hormones')
ON CONFLICT DO NOTHING;

COMMENT ON TABLE users IS 'User accounts integrated with Replit Auth';
COMMENT ON TABLE mood_entries IS 'Daily mood check-ins with optional notes and symptoms';
COMMENT ON TABLE wellness_suggestions IS 'AI-generated personalized wellness recommendations';
COMMENT ON TABLE sessions IS 'Session storage for Replit Auth';