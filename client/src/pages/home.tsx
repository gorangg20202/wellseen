import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { DesktopSidebar, MobileNavigation, TopNavigation } from "@/components/ui/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { NotificationBar } from "@/components/NotificationBar";
import { Link } from "wouter";
import { 
  Heart, 
  Activity, 
  Users, 
  MapPin, 
  Smile
} from "lucide-react";

interface DashboardData {
  mood?: {
    mood: string;
  };
  activities?: Array<{
    id: string;
    activityType: string;
    duration: number;
  }>;
}

const moodEmojis = {
  'very-happy': '😄',
  'happy': '😊',
  'neutral': '😐',
  'sad': '😢',
  'very-sad': '😭'
};

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [currentSuggestion, setCurrentSuggestion] = useState<any>(null);

  // Fetch dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery<DashboardData>({
    queryKey: ['/api/dashboard'],
    retry: false,
  });

  // Fetch wellness suggestion
  const { data: wellnessSuggestion, isLoading: suggestionLoading } = useQuery({
    queryKey: ['/api/wellness-suggestion'],
    enabled: showSuggestion,
    retry: false,
  });

  // Log mood mutation
  const logMoodMutation = useMutation({
    mutationFn: async (mood: string) => {
      await apiRequest('POST', '/api/mood-entries', { mood });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      setSelectedMood('');
      setShowSuggestion(true); // Show AI suggestion after mood logging
      toast({
        title: "Mood Logged",
        description: "Getting your personalized wellness suggestion...",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to log mood",
        variant: "destructive",
      });
    },
  });

  // Feedback mutation for wellness suggestions
  const feedbackMutation = useMutation({
    mutationFn: async ({ suggestionId, helpful }: { suggestionId: string; helpful: boolean }) => {
      await apiRequest('POST', '/api/wellness-feedback', { suggestionId, helpful });
    },
    onSuccess: () => {
      toast({
        title: "Feedback Recorded",
        description: "Thank you for your feedback!",
      });
      setShowSuggestion(false);
      setCurrentSuggestion(null);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to record feedback. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood);
  };

  const handleMoodSubmit = () => {
    if (selectedMood) {
      logMoodMutation.mutate(selectedMood);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-gray-900">
        <div className="flex items-center justify-center h-screen">
          <div className="text-neutral-600 dark:text-neutral-400">Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-gray-900">
        <div className="flex items-center justify-center h-screen">
          <Card className="w-96">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">Welcome to WellSync</h2>
              <p className="text-neutral-600 dark:text-neutral-400 mb-6">
                Please log in to access your health dashboard
              </p>
              <Button 
                className="w-full"
                onClick={() => window.location.href = '/api/login'}
              >
                Log In
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <DesktopSidebar />
      <MobileNavigation user={user} />

      <main className="md:ml-64">
        <TopNavigation 
          user={user} 
          notificationCount={3}
        />

        <div className="p-4 md:p-6">
          {/* Notification Bar */}
          <NotificationBar />
          
          {/* Welcome Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 wellseen-bg rounded-full flex items-center justify-center">
                <Heart className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold wellseen-primary">
                  Welcome back, {user?.firstName || 'there'}!
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  How are you feeling today? Let's start your wellness journey.
                </p>
              </div>
            </div>
          </div>

          {/* Mood Check-in Section */}
          {!showSuggestion && (
            <Card className="mb-6 border-green-200 calm-gradient">
              <CardContent className="p-8">
                <div className="text-center">
                  <h2 className="text-2xl font-bold wellseen-primary mb-4">Daily Mood Check-in</h2>
                  <p className="text-gray-600 mb-6">Tell us how you're feeling so we can give you personalized wellness suggestions</p>
                  
                  <div className="grid grid-cols-5 gap-4 mb-6 max-w-lg mx-auto">
                    {Object.entries(moodEmojis).map(([mood, emoji]) => (
                      <button
                        key={mood}
                        onClick={() => handleMoodSelect(mood)}
                        className={`p-4 rounded-xl border-2 transition-all hover:scale-105 ${
                          selectedMood === mood 
                            ? 'border-green-500 bg-green-100 dark:bg-green-900' 
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        <div className="text-4xl mb-2">{emoji}</div>
                        <div className="text-sm font-medium capitalize text-gray-700 dark:text-gray-300">
                          {mood.replace('-', ' ')}
                        </div>
                      </button>
                    ))}
                  </div>
                  
                  {selectedMood && (
                    <Button 
                      onClick={handleMoodSubmit}
                      size="lg"
                      className="wellseen-bg hover:bg-green-600 text-lg px-8 py-4 h-auto"
                      disabled={logMoodMutation.isPending}
                    >
                      {logMoodMutation.isPending ? 'Getting Your Suggestion...' : 'Get My Wellness Suggestion'}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Wellness Suggestion */}
          {showSuggestion && (
            <Card className="mb-6 border-green-300 bg-gradient-to-br from-green-50 to-green-100">
              <CardContent className="p-8">
                <div className="text-center">
                  <div className="w-16 h-16 wellseen-bg rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold wellseen-primary mb-4">Your Personalized Wellness Suggestion</h2>
                  
                  {suggestionLoading ? (
                    <div className="py-8">
                      <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                      <p className="text-gray-600">Creating your personalized suggestion...</p>
                    </div>
                  ) : wellnessSuggestion ? (
                    <div className="text-left bg-white rounded-lg p-6 mb-6 shadow-sm">
                      <h3 className="font-semibold text-lg text-gray-800 mb-3">{wellnessSuggestion.title}</h3>
                      <p className="text-gray-600 mb-4">{wellnessSuggestion.description}</p>
                      {wellnessSuggestion.steps && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-800">How to do it:</h4>
                          <ol className="list-decimal list-inside text-gray-600 space-y-1">
                            {wellnessSuggestion.steps.map((step: string, index: number) => (
                              <li key={index}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-left bg-white rounded-lg p-6 mb-6 shadow-sm">
                      <h3 className="font-semibold text-lg text-gray-800 mb-3">Breathing Exercise</h3>
                      <p className="text-gray-600 mb-4">Based on your mood, try this simple breathing exercise to help center yourself and find calm.</p>
                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-800">How to do it:</h4>
                        <ol className="list-decimal list-inside text-gray-600 space-y-1">
                          <li>Find a comfortable seated position</li>
                          <li>Breathe in slowly for 4 counts</li>
                          <li>Hold your breath for 4 counts</li>
                          <li>Exhale slowly for 6 counts</li>
                          <li>Repeat 5-10 times</li>
                        </ol>
                      </div>
                    </div>
                  )}
                  
                  {/* Feedback Section */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-800">Was this helpful?</h3>
                    <div className="flex justify-center space-x-4">
                      <Button
                        onClick={() => feedbackMutation.mutate({ suggestionId: wellnessSuggestion?.id || 'demo', helpful: true })}
                        variant="outline"
                        className="border-green-300 text-green-700 hover:bg-green-50"
                        disabled={feedbackMutation.isPending}
                      >
                        👍 Yes, helpful
                      </Button>
                      <Button
                        onClick={() => feedbackMutation.mutate({ suggestionId: wellnessSuggestion?.id || 'demo', helpful: false })}
                        variant="outline"
                        className="border-gray-300 text-gray-700 hover:bg-gray-50"
                        disabled={feedbackMutation.isPending}
                      >
                        👎 Not helpful
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Monetizable Feature */}
          <Card className="mb-6 border-2 border-green-300 bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="w-16 h-16 wellseen-bg rounded-full flex items-center justify-center mx-auto mb-4">
                  <Activity className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">Daily Wellness Reports</h3>
                <p className="text-gray-600 mb-4">
                  Get personalized daily insights, mood patterns, and AI-powered recommendations delivered to your inbox.
                </p>
                <div className="text-2xl font-bold wellseen-primary mb-4">$5/month</div>
                <Button 
                  size="lg" 
                  className="wellseen-bg hover:bg-green-600 mb-2"
                  disabled
                >
                  Coming Soon
                </Button>
                <p className="text-sm text-gray-500">Join our waitlist to be notified</p>
              </div>
            </CardContent>
          </Card>

          {/* Coming Soon Features */}
          <Card className="mb-6 bg-gray-50 border-gray-200">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold text-center text-gray-900 mb-6">Coming Soon</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Activity className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Apple Health Integration</h4>
                  <p className="text-sm text-gray-600">Connect your wearables and health data</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Friend Challenges</h4>
                  <p className="text-sm text-gray-600">Wellness challenges with friends</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-3">
                    <MapPin className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">EMR Upload</h4>
                  <p className="text-sm text-gray-600">Share data with healthcare providers</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Heart className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">On-Demand Medical Support</h4>
                  <p className="text-sm text-gray-600">Chat with physicians and medical residents</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Share Section */}
          <Card className="mb-6">
            <CardContent className="p-6 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Help us improve Wellseen</h3>
              <div className="space-y-3">
                <Button 
                  variant="outline" 
                  className="border-green-300 text-green-700 hover:bg-green-50"
                  onClick={() => window.open('https://forms.gle/wellseen-feedback', '_blank')}
                >
                  Share Feedback
                </Button>
                <p className="text-sm text-gray-500">Your input helps us create better wellness experiences</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <MobileNavigation user={user} />
    </div>
  );
}