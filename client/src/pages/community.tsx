import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DesktopSidebar, MobileNavigation, TopNavigation } from "@/components/ui/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { 
  Users, 
  Trophy, 
  MapPin, 
  Heart, 
  Target, 
  Calendar,
  TrendingUp,
  Award,
  Clock,
  Activity
} from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  goalType: string;
  goalValue: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

interface Friend {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  profileImageUrl?: string;
}

interface FriendActivity {
  id: string;
  activityType: string;
  duration: number;
  createdAt: string;
  userName: string;
  userProfileImage?: string;
}

export default function Community() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch active challenges
  const { data: challenges = [], isLoading: challengesLoading } = useQuery<Challenge[]>({
    queryKey: ['/api/challenges'],
    retry: false,
  });

  // Fetch friends
  const { data: friends = [], isLoading: friendsLoading } = useQuery<Friend[]>({
    queryKey: ['/api/friends'],
    retry: false,
  });

  // Fetch friend activity
  const { data: friendActivity = [], isLoading: activityLoading } = useQuery<FriendActivity[]>({
    queryKey: ['/api/friends/activity'],
    retry: false,
  });

  // Join challenge mutation
  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      await apiRequest('POST', `/api/challenges/${challengeId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/challenges'] });
      toast({
        title: "Challenge Joined!",
        description: "You've successfully joined the challenge. Good luck!",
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
        description: "Failed to join challenge. You may already be participating.",
        variant: "destructive",
      });
    },
  });

  const handleJoinChallenge = (challengeId: string) => {
    joinChallengeMutation.mutate(challengeId);
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  const getGoalTypeIcon = (goalType: string) => {
    switch (goalType) {
      case 'steps': return <Target className="w-4 h-4" />;
      case 'exercise_minutes': return <Activity className="w-4 h-4" />;
      case 'mood_logs': return <Heart className="w-4 h-4" />;
      default: return <Trophy className="w-4 h-4" />;
    }
  };

  const getGoalTypeText = (goalType: string) => {
    switch (goalType) {
      case 'steps': return 'steps';
      case 'exercise_minutes': return 'exercise minutes';
      case 'mood_logs': return 'mood check-ins';
      default: return 'activities';
    }
  };

  if (challengesLoading || friendsLoading || activityLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-health-blue border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-neutral-600 dark:text-neutral-400">Loading community data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-gray-900">
      <DesktopSidebar />
      <MobileNavigation />
      
      <main className="md:ml-64 pb-20 md:pb-0">
        <TopNavigation user={user} />

        <div className="p-4 md:p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">Community & Challenges</h1>
              <p className="text-neutral-600 dark:text-neutral-400">Connect with others and participate in wellness challenges</p>
            </div>
          </div>

          {/* Community Support Banner */}
          <Card className="mood-gradient text-white mb-6">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2 flex items-center">
                    <MapPin className="w-5 h-5 mr-2" />
                    Neighborhood Support
                  </h3>
                  <p className="text-purple-100 mb-4">
                    Someone in your area could use encouragement. Send a kind message or suggest a local walking buddy!
                  </p>
                  <Button className="bg-white text-calm-purple hover:bg-purple-50">
                    Send Support
                  </Button>
                </div>
                <div className="ml-4">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Heart className="w-6 h-6" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Challenges */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-200 flex items-center">
                <Trophy className="w-5 h-5 health-blue mr-2" />
                Active Challenges
              </h2>
            </div>

            {challenges.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {challenges.map((challenge) => {
                  const daysRemaining = getDaysRemaining(challenge.endDate);
                  const mockProgress = Math.random() * 100; // In real app, this would come from user participation data
                  
                  return (
                    <Card key={challenge.id} className="health-metric-card">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-mood-orange rounded-full flex items-center justify-center mr-3">
                              {getGoalTypeIcon(challenge.goalType)}
                            </div>
                            <div>
                              <CardTitle className="text-lg">{challenge.title}</CardTitle>
                              <Badge variant="secondary" className="mt-1">
                                {getGoalTypeText(challenge.goalType)}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-4">
                          {challenge.description}
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-neutral-600 dark:text-neutral-400">Goal</span>
                            <span className="font-medium">
                              {challenge.goalValue.toLocaleString()} {getGoalTypeText(challenge.goalType)}
                            </span>
                          </div>
                          <Progress value={mockProgress} className="mb-2" />
                          <div className="flex justify-between text-xs text-neutral-500">
                            <span>{Math.round(mockProgress)}% complete</span>
                            <span>{daysRemaining} days left</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center text-sm text-neutral-600 dark:text-neutral-400">
                            <Users className="w-4 h-4 mr-1" />
                            <span>{Math.floor(Math.random() * 500) + 100} participants</span>
                          </div>
                          <div className="flex items-center text-sm text-neutral-600 dark:text-neutral-400">
                            <Calendar className="w-4 h-4 mr-1" />
                            <span>{new Date(challenge.startDate).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <Button 
                          className="w-full bg-health-blue hover:bg-blue-600"
                          onClick={() => handleJoinChallenge(challenge.id)}
                          disabled={joinChallengeMutation.isPending}
                        >
                          {joinChallengeMutation.isPending ? "Joining..." : "Join Challenge"}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200 mb-2">
                    No active challenges
                  </h3>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    Check back soon for new wellness challenges to join!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Community Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Friends List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 health-blue mr-2" />
                  Friends ({friends.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {friends.length > 0 ? (
                  <div className="space-y-3">
                    {friends.slice(0, 5).map((friend) => (
                      <div key={friend.id} className="flex items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        {friend.profileImageUrl ? (
                          <img 
                            src={friend.profileImageUrl} 
                            alt={friend.firstName || friend.email}
                            className="w-10 h-10 rounded-full object-cover mr-3"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-health-blue rounded-full flex items-center justify-center text-white font-bold mr-3">
                            {(friend.firstName?.[0] || friend.email[0]).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-neutral-800 dark:text-neutral-200">
                            {friend.firstName ? `${friend.firstName} ${friend.lastName || ''}`.trim() : friend.email.split('@')[0]}
                          </p>
                          <p className="text-sm text-neutral-600 dark:text-neutral-400">
                            {friend.email}
                          </p>
                        </div>
                      </div>
                    ))}
                    {friends.length > 5 && (
                      <div className="text-center">
                        <Button variant="ghost" className="text-health-blue">
                          View All Friends
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-neutral-600 dark:text-neutral-400 mb-3">
                      No friends connected yet
                    </p>
                    <Button className="bg-health-blue hover:bg-blue-600">
                      Find Friends
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Friend Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Heart className="w-5 h-5 text-red-500 mr-2" />
                  Friend Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {friendActivity.length > 0 ? (
                  <div className="space-y-4">
                    {friendActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center">
                        <div className="w-8 h-8 bg-wellness-green rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                          {activity.userName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                            {activity.userName} completed {activity.activityType.toLowerCase()}
                          </p>
                          <div className="flex items-center text-xs text-neutral-600 dark:text-neutral-400">
                            <Clock className="w-3 h-3 mr-1" />
                            {activity.duration} minutes • {new Date(activity.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-neutral-600 dark:text-neutral-400">
                      No recent friend activity
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Leaderboard Section */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="w-5 h-5 mood-orange mr-2" />
                Weekly Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Sarah Johnson", score: 15420, rank: 1 },
                  { name: "Mike Chen", score: 14850, rank: 2 },
                  { name: "Emma Davis", score: 13200, rank: 3 },
                  { name: "You", score: 12800, rank: 4 },
                  { name: "Alex Turner", score: 11950, rank: 5 },
                ].map((entry) => (
                  <div key={entry.rank} className={`flex items-center p-3 rounded-lg ${
                    entry.name === "You" ? "bg-blue-50 dark:bg-blue-900/30 border border-health-blue" : "bg-gray-50 dark:bg-gray-800"
                  }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mr-3 ${
                      entry.rank === 1 ? "bg-yellow-500 text-white" :
                      entry.rank === 2 ? "bg-gray-400 text-white" :
                      entry.rank === 3 ? "bg-amber-600 text-white" :
                      "bg-gray-300 text-gray-700"
                    }`}>
                      {entry.rank}
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium ${entry.name === "You" ? "health-blue" : "text-neutral-800 dark:text-neutral-200"}`}>
                        {entry.name}
                      </p>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        {entry.score.toLocaleString()} points this week
                      </p>
                    </div>
                    {entry.rank <= 3 && (
                      <Trophy className={`w-5 h-5 ${
                        entry.rank === 1 ? "text-yellow-500" :
                        entry.rank === 2 ? "text-gray-400" :
                        "text-amber-600"
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
