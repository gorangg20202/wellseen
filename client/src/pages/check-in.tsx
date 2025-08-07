import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Heart, ThumbsUp, ThumbsDown, ArrowLeft, MessageSquare, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const moodEmojis = {
  'very-happy': '😄',
  'happy': '😊',
  'neutral': '😐',
  'sad': '😢',
  'very-sad': '😭'
};

const moodLabels = {
  'very-happy': 'Very Happy',
  'happy': 'Happy',
  'neutral': 'Neutral',
  'sad': 'Sad',
  'very-sad': 'Very Sad'
};

export default function CheckIn() {
  const [step, setStep] = useState<'mood' | 'suggestion' | 'complete'>('mood');
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [symptoms, setSymptoms] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestion, setSuggestion] = useState<any>(null);

  const generateSuggestionMutation = useMutation({
    mutationFn: async (data: { mood: string; notes?: string; symptoms?: string }) => {
      const response = await apiRequest('POST', '/api/wellness-suggestions', data);
      return response.json();
    },
  });

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood);
  };

  const handleMoodSubmit = async () => {
    if (!selectedMood) return;
    
    setIsGenerating(true);
    setStep('suggestion');
    
    try {
      const response = await generateSuggestionMutation.mutateAsync({
        mood: selectedMood,
        notes: notes.trim() || undefined,
        symptoms: symptoms.trim() || undefined,
      });
      setSuggestion(response);
    } catch (error) {
      console.error('Error generating suggestion:', error);
      // Fallback to local suggestions if API fails
      const fallbackSuggestions = {
        'very-happy': {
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
      
      const selectedSuggestion = fallbackSuggestions[selectedMood as keyof typeof fallbackSuggestions] || fallbackSuggestions.neutral;
      setSuggestion(selectedSuggestion);
    }
    
    setIsGenerating(false);
  };

  const handleFeedback = (helpful: boolean) => {
    // In a real app, this would send feedback to the server
    setStep('complete');
  };

  const resetCheckIn = () => {
    setStep('mood');
    setSelectedMood('');
    setNotes('');
    setSymptoms('');
    setSuggestion(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center space-x-3 cursor-pointer group">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-105">
                <Heart className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-light tracking-wide bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Wellseen
              </h1>
            </div>
          </Link>
          <Link href="/">
            <Button variant="ghost" className="rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-all duration-300">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Home
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Mood Selection Step */}
        {step === 'mood' && (
          <Card className="border-green-200">
            <CardContent className="p-12">
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-green-300 to-blue-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
                  <Heart className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-4xl font-extralight text-gray-800 mb-6 tracking-wide">How are you feeling?</h2>
                <p className="text-lg font-light text-gray-500 mb-12 max-w-lg mx-auto leading-relaxed">
                  Take a moment to honor where you are right now. Your companion is here to listen.
                </p>
                
                <div className="grid grid-cols-5 gap-6 mb-12 max-w-2xl mx-auto">
                  {Object.entries(moodEmojis).map(([mood, emoji]) => (
                    <button
                      key={mood}
                      onClick={() => handleMoodSelect(mood)}
                      className={`p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-110 hover:-translate-y-1 ${
                        selectedMood === mood 
                          ? 'border-green-400 bg-gradient-to-br from-green-50 to-blue-50 shadow-xl shadow-green-200/50' 
                          : 'border-gray-100 hover:border-green-200 hover:shadow-lg hover:bg-white'
                      }`}
                    >
                      <div className="text-5xl mb-3 filter drop-shadow-sm">{emoji}</div>
                    </button>
                  ))}
                </div>

                {selectedMood && (
                  <div className="max-w-lg mx-auto space-y-8 mb-12">
                    {/* Optional Notes Field */}
                    <div className="space-y-3">
                      <Label htmlFor="notes" className="text-base font-light text-gray-600 block text-center">
                        What's on your heart today?
                      </Label>
                      <Textarea
                        id="notes"
                        placeholder="Share your thoughts, feelings, or anything else you'd like your companion to know..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="min-h-[100px] resize-none border-gray-100 focus:border-green-300 focus:ring-green-200 rounded-2xl text-center bg-gray-50/50 font-light placeholder:text-gray-400"
                        maxLength={500}
                      />
                      <div className="text-xs text-gray-400 text-center">
                        {notes.length}/500
                      </div>
                    </div>

                    {/* Optional Symptoms Field */}
                    <div className="space-y-3">
                      <Label htmlFor="symptoms" className="text-base font-light text-gray-600 block text-center">
                        How is your body feeling?
                      </Label>
                      <Textarea
                        id="symptoms"
                        placeholder="Energy levels, sleep, stress, any physical sensations you'd like to share..."
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        className="min-h-[80px] resize-none border-gray-100 focus:border-green-300 focus:ring-green-200 rounded-2xl text-center bg-gray-50/50 font-light placeholder:text-gray-400"
                        maxLength={300}
                      />
                      <div className="text-xs text-gray-400 text-center">
                        {symptoms.length}/300
                      </div>
                    </div>
                  </div>
                )}
                
                {selectedMood && (
                  <Button 
                    onClick={handleMoodSubmit}
                    size="lg"
                    disabled={generateSuggestionMutation.isPending}
                    className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white text-lg px-12 py-6 h-auto rounded-full shadow-2xl transition-all duration-500 transform hover:scale-105 hover:shadow-green-200/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none font-light tracking-wide"
                  >
                    {generateSuggestionMutation.isPending ? 'Creating your moment...' : 'Receive Guidance'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Suggestion Step */}
        {step === 'suggestion' && (
          <Card className="border-green-100 shadow-2xl bg-gradient-to-br from-white via-green-50/30 to-blue-50/30">
            <CardContent className="p-12">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-green-300 to-blue-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
                  <Heart className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-3xl font-extralight text-gray-800 mb-8 tracking-wide">Your Wellness Moment</h2>
                
                {isGenerating ? (
                  <div className="py-12">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-300 to-blue-400 rounded-3xl flex items-center justify-center mx-auto mb-8 animate-pulse shadow-2xl">
                      <Sparkles className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-light text-gray-700 mb-4">Crafting your moment...</h3>
                    <p className="text-lg font-light text-gray-500">Your companion is creating something special just for you.</p>
                  </div>
                ) : suggestion && (
                  <>
                    <div className="text-center bg-white/80 backdrop-blur-sm rounded-3xl p-8 mb-8 shadow-xl border border-green-100/50">
                      <div className="flex items-center justify-center mb-6">
                        <div className="w-16 h-16 bg-gradient-to-br from-green-200 to-blue-300 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                          <span className="text-3xl filter drop-shadow-sm">{moodEmojis[selectedMood as keyof typeof moodEmojis]}</span>
                        </div>
                        <div className="text-left">
                          <h3 className="text-2xl font-light text-gray-800 tracking-wide">{suggestion.title}</h3>
                          <p className="text-sm font-light text-gray-500 mt-1">A moment crafted for you</p>
                        </div>
                      </div>
                      <p className="text-lg font-light text-gray-600 mb-8 leading-relaxed">{suggestion.description}</p>
                      {suggestion.steps && (
                        <div className="space-y-6 text-left">
                          <h4 className="text-lg font-light text-gray-700 text-center">Your practice:</h4>
                          <div className="space-y-4">
                            {suggestion.steps.map((step: string, index: number) => (
                              <div key={index} className="flex items-start">
                                <div className="w-8 h-8 bg-gradient-to-br from-green-300 to-blue-400 rounded-full flex items-center justify-center text-white text-sm font-medium mr-4 mt-1 flex-shrink-0 shadow-lg">
                                  {index + 1}
                                </div>
                                <p className="font-light text-gray-700 leading-relaxed">{step}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {suggestion.duration && (
                        <div className="mt-6 pt-6 border-t border-gray-100">
                          <p className="text-sm font-light text-gray-500">Duration: {suggestion.duration}</p>
                        </div>
                      )}
                    </div>
                    
                    {/* Feedback Section */}
                    <div className="space-y-6">
                      <h3 className="text-lg font-light text-gray-600">How does this feel?</h3>
                      <div className="flex justify-center space-x-6">
                        <Button
                          onClick={() => handleFeedback(true)}
                          className="bg-gradient-to-r from-green-400 to-green-500 hover:from-green-500 hover:to-green-600 text-white px-8 py-4 rounded-full shadow-lg transition-all duration-300 hover:scale-105 font-light"
                        >
                          <ThumbsUp className="w-5 h-5 mr-2" />
                          This helps
                        </Button>
                        <Button
                          onClick={() => handleFeedback(false)}
                          variant="outline"
                          className="border-gray-200 text-gray-600 hover:bg-gray-50 px-8 py-4 rounded-full transition-all duration-300 hover:shadow-md font-light"
                        >
                          <ThumbsDown className="w-5 h-5 mr-2" />
                          Not quite
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Complete Step */}
        {step === 'complete' && (
          <Card className="border-green-100 shadow-2xl bg-gradient-to-br from-white via-green-50/20 to-blue-50/20">
            <CardContent className="p-12 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-green-300 to-blue-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
                <Heart className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-extralight text-gray-800 mb-6 tracking-wide">Thank you</h2>
              <p className="text-lg font-light text-gray-500 mb-12 max-w-lg mx-auto leading-relaxed">
                Your voice helps us create better moments of care. We're grateful you shared this journey with us.
              </p>
              
              <div className="space-y-6">
                <Button 
                  onClick={resetCheckIn}
                  size="lg"
                  className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white text-lg px-12 py-6 h-auto rounded-full shadow-2xl transition-all duration-500 transform hover:scale-105 hover:shadow-green-200/50 font-light tracking-wide"
                >
                  Begin Again
                </Button>
                
                <div className="pt-4">
                  <Button 
                    variant="outline"
                    size="lg" 
                    className="border-green-200 text-green-600 hover:bg-green-50 text-lg px-12 py-6 h-auto rounded-full transition-all duration-300 hover:shadow-lg font-light"
                    onClick={() => window.open('https://docs.google.com/forms/d/e/1FAIpQLSeQ_JL5LsnS_uajh1CBbNJaKNBNuxHplYQj0wYjgrkB0914YQ/viewform?usp=dialog', '_blank')}
                  >
                    Join Our Community
                  </Button>
                </div>
                
                <p className="text-sm font-light text-gray-400 mt-6">
                  More beautiful moments coming soon
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}