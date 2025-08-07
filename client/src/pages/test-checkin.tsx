import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function TestCheckin() {
  const [mood, setMood] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!mood) return;
    
    setLoading(true);
    try {
      const result = await fetch('/api/check-in', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: 'test-user-' + Date.now(),
          mood,
          notes: notes || null
        }),
      });
      
      const data = await result.json();
      setResponse(data);
    } catch (error) {
      setResponse({ error: 'Failed to submit check-in' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-800">
              Wellseen Check-In Test
            </CardTitle>
            <CardDescription>
              Test the Supabase integration for mood tracking
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-3">How are you feeling?</h3>
              <div className="grid grid-cols-5 gap-3">
                {[
                  { emoji: '😀', mood: 'happy', label: 'Happy' },
                  { emoji: '😐', mood: 'neutral', label: 'Neutral' },
                  { emoji: '😢', mood: 'sad', label: 'Sad' },
                  { emoji: '😠', mood: 'angry', label: 'Angry' },
                  { emoji: '😴', mood: 'tired', label: 'Tired' },
                  { emoji: '😰', mood: 'anxious', label: 'Anxious' },
                  { emoji: '😵', mood: 'stressed', label: 'Stressed' },
                  { emoji: '🤯', mood: 'overwhelmed', label: 'Overwhelmed' }
                ].map(({ emoji, mood: moodValue, label }) => (
                  <button
                    key={moodValue}
                    onClick={() => setMood(moodValue)}
                    className={`p-4 rounded-2xl border-2 transition-all hover:scale-105 ${
                      mood === moodValue
                        ? 'border-orange-400 bg-orange-50 shadow-lg'
                        : 'border-gray-200 bg-white hover:border-orange-200'
                    }`}
                  >
                    <div className="text-3xl mb-1">{emoji}</div>
                    <div className="text-sm font-medium text-gray-700">{label}</div>
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optional)
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How are you feeling today? Any thoughts to share..."
                className="min-h-[100px]"
              />
            </div>
            
            <Button 
              onClick={handleSubmit}
              disabled={!mood || loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white"
            >
              {loading ? 'Submitting...' : 'Submit Check-In'}
            </Button>
          </CardContent>
        </Card>

        {response && (
          <Card>
            <CardHeader>
              <CardTitle>Response</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-auto">
                {JSON.stringify(response, null, 2)}
              </pre>
              {response.feedback && (
                <div className="mt-4 p-4 bg-orange-50 rounded-lg border-l-4 border-orange-400">
                  <p className="text-orange-800 font-medium">{response.feedback}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}