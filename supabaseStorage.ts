import { supabase } from "./supabase";
import type {
  User,
  UpsertUser,
  MoodEntry,
  InsertMoodEntry,
  WellnessSuggestion,
  InsertWellnessSuggestion
} from "@shared/schema";

// Supabase-specific storage operations for Wellseen core features
export class SupabaseStorage {
  // User operations for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching user:', error);
      return undefined;
    }
    
    return data as User || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Map camelCase to snake_case for Supabase
    const supabaseUser = {
      id: userData.id,
      email: userData.email,
      first_name: userData.firstName,
      last_name: userData.lastName,
      profile_image_url: userData.profileImageUrl,
      updated_at: new Date().toISOString(),
    };
    
    const { data, error } = await supabase
      .from('users')
      .upsert(supabaseUser)
      .select()
      .single();
    
    if (error) {
      console.error('Error upserting user:', error);
      throw error;
    }
    
    return data as User;
  }

  // Mood tracking - core Wellseen feature
  async createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry> {
    // Map camelCase to snake_case for Supabase
    const supabaseEntry = {
      user_id: entry.userId,
      mood: entry.mood,
      notes: entry.notes,
      symptoms: entry.symptoms
    };
    
    const { data, error } = await supabase
      .from('mood_entries')
      .insert(supabaseEntry)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating mood entry:', error);
      throw error;
    }
    
    return data as MoodEntry;
  }

  async getMoodEntries(userId: string, limit = 30): Promise<MoodEntry[]> {
    const { data, error } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) {
      console.error('Error fetching mood entries:', error);
      throw error;
    }
    
    return data as MoodEntry[] || [];
  }

  async getLatestMoodEntry(userId: string): Promise<MoodEntry | undefined> {
    const { data, error } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching latest mood entry:', error);
      return undefined;
    }
    
    return data as MoodEntry || undefined;
  }

  // Wellness suggestions - AI-powered feature
  async createWellnessSuggestion(suggestion: InsertWellnessSuggestion): Promise<WellnessSuggestion> {
    const { data, error } = await supabase
      .from('wellness_suggestions')
      .insert(suggestion)
      .select()
      .single();
    
    if (error) {
      console.error('Error creating wellness suggestion:', error);
      throw error;
    }
    
    return data as WellnessSuggestion;
  }

  async getWellnessSuggestions(userId: string): Promise<WellnessSuggestion[]> {
    const { data, error } = await supabase
      .from('wellness_suggestions')
      .select('*')
      .eq('userId', userId)
      .eq('isCompleted', false)
      .order('createdAt', { ascending: false })
      .limit(5);
    
    if (error) {
      console.error('Error fetching wellness suggestions:', error);
      throw error;
    }
    
    return data as WellnessSuggestion[] || [];
  }

  async updateWellnessSuggestion(id: string, updates: Partial<InsertWellnessSuggestion>): Promise<WellnessSuggestion> {
    const { data, error } = await supabase
      .from('wellness_suggestions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Error updating wellness suggestion:', error);
      throw error;
    }
    
    return data as WellnessSuggestion;
  }

  // Test method to verify Supabase tables are accessible
  async testTables(): Promise<boolean> {
    try {
      // Test users table
      const { error: usersError } = await supabase
        .from('users')
        .select('count')
        .limit(1);
      
      if (usersError) {
        console.log('Users table test:', usersError.message);
        return false;
      }

      // Test mood_entries table
      const { error: moodError } = await supabase
        .from('mood_entries')
        .select('count')
        .limit(1);
      
      if (moodError) {
        console.log('Mood entries table test:', moodError.message);
        return false;
      }

      console.log('✓ Supabase tables accessible');
      return true;
    } catch (err) {
      console.error('Supabase table test failed:', err);
      return false;
    }
  }
}

export const supabaseStorage = new SupabaseStorage();