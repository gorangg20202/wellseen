import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DesktopSidebar, MobileNavigation, TopNavigation } from "@/components/ui/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { 
  Activity, 
  Heart, 
  Moon, 
  Footprints, 
  Plus, 
  TrendingUp,
  Calendar,
  Clock,
  Target
} from "lucide-react";

interface HealthMetric {
  id: string;
  date: string;
  steps?: number;
  heartRate?: number;
  sleepHours?: string;
  activeMinutes?: number;
  caloriesBurned?: number;
  createdAt: string;
}

interface Activity {
  id: string;
  activityType: string;
  duration: number;
  intensity: string;
  caloriesBurned?: number;
  notes?: string;
  createdAt: string;
}

export default function Tracking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showMetricModal, setShowMetricModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);

  // Form states
  const [metricForm, setMetricForm] = useState({
    date: new Date().toISOString().split('T')[0],
    steps: '',
    heartRate: '',
    sleepHours: '',
    activeMinutes: '',
    caloriesBurned: ''
  });

  const [activityForm, setActivityForm] = useState({
    activityType: '',
    duration: '',
    intensity: '',
    caloriesBurned: '',
    notes: ''
  });

  // Fetch health metrics
  const { data: healthMetrics = [], isLoading: metricsLoading } = useQuery<HealthMetric[]>({
    queryKey: ['/api/health-metrics'],
    retry: false,
  });

  // Fetch activities
  const { data: activities = [], isLoading: activitiesLoading } = useQuery<Activity[]>({
    queryKey: ['/api/activities'],
    retry: false,
  });

  // Create health metric mutation
  const createMetricMutation = useMutation({
    mutationFn: async (metricData: any) => {
      await apiRequest('POST', '/api/health-metrics', metricData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/health-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      setShowMetricModal(false);
      setMetricForm({
        date: new Date().toISOString().split('T')[0],
        steps: '',
        heartRate: '',
        sleepHours: '',
        activeMinutes: '',
        caloriesBurned: ''
      });
      toast({
        title: "Health Metric Added",
        description: "Your health data has been saved successfully!",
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
        description: "Failed to save health metric",
        variant: "destructive",
      });
    },
  });

  // Create activity mutation
  const createActivityMutation = useMutation({
    mutationFn: async (activityData: any) => {
      await apiRequest('POST', '/api/activities', activityData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      setShowActivityModal(false);
      setActivityForm({
        activityType: '',
        duration: '',
        intensity: '',
        caloriesBurned: '',
        notes: ''
      });
      toast({
        title: "Activity Logged",
        description: "Your activity has been recorded successfully!",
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
        description: "Failed to log activity",
        variant: "destructive",
      });
    },
  });

  const handleMetricSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const metricData: any = {
      date: metricForm.date,
    };

    if (metricForm.steps) metricData.steps = parseInt(metricForm.steps);
    if (metricForm.heartRate) metricData.heartRate = parseInt(metricForm.heartRate);
    if (metricForm.sleepHours) metricData.sleepHours = parseFloat(metricForm.sleepHours);
    if (metricForm.activeMinutes) metricData.activeMinutes = parseInt(metricForm.activeMinutes);
    if (metricForm.caloriesBurned) metricData.caloriesBurned = parseInt(metricForm.caloriesBurned);

    createMetricMutation.mutate(metricData);
  };

  const handleActivitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const activityData: any = {
      activityType: activityForm.activityType,
      duration: parseInt(activityForm.duration),
      intensity: activityForm.intensity,
    };

    if (activityForm.caloriesBurned) activityData.caloriesBurned = parseInt(activityForm.caloriesBurned);
    if (activityForm.notes) activityData.notes = activityForm.notes;

    createActivityMutation.mutate(activityData);
  };

  const getActivityColor = (intensity: string) => {
    switch (intensity.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const latestMetric = healthMetrics[0];

  if (metricsLoading || activitiesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-health-blue border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-neutral-600 dark:text-neutral-400">Loading health tracking data...</p>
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
              <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">Health Tracking</h1>
              <p className="text-neutral-600 dark:text-neutral-400">Monitor your daily health metrics and activities</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Dialog open={showMetricModal} onOpenChange={setShowMetricModal}>
              <DialogTrigger asChild>
                <Card className="health-metric-card cursor-pointer hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-health-blue rounded-full flex items-center justify-center mb-3 mx-auto">
                          <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="font-semibold text-neutral-800 dark:text-neutral-200 mb-1">Log Health Metrics</h3>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">Steps, heart rate, sleep, etc.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 health-blue" />
                    Log Health Metrics
                  </DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleMetricSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={metricForm.date}
                      onChange={(e) => setMetricForm({...metricForm, date: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="steps">Steps</Label>
                      <Input
                        id="steps"
                        type="number"
                        placeholder="8,000"
                        value={metricForm.steps}
                        onChange={(e) => setMetricForm({...metricForm, steps: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="heartRate">Heart Rate (BPM)</Label>
                      <Input
                        id="heartRate"
                        type="number"
                        placeholder="72"
                        value={metricForm.heartRate}
                        onChange={(e) => setMetricForm({...metricForm, heartRate: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sleepHours">Sleep Hours</Label>
                      <Input
                        id="sleepHours"
                        type="number"
                        step="0.1"
                        placeholder="7.5"
                        value={metricForm.sleepHours}
                        onChange={(e) => setMetricForm({...metricForm, sleepHours: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="activeMinutes">Active Minutes</Label>
                      <Input
                        id="activeMinutes"
                        type="number"
                        placeholder="45"
                        value={metricForm.activeMinutes}
                        onChange={(e) => setMetricForm({...metricForm, activeMinutes: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="caloriesBurned">Calories Burned</Label>
                    <Input
                      id="caloriesBurned"
                      type="number"
                      placeholder="420"
                      value={metricForm.caloriesBurned}
                      onChange={(e) => setMetricForm({...metricForm, caloriesBurned: e.target.value})}
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-health-blue hover:bg-blue-600"
                    disabled={createMetricMutation.isPending}
                  >
                    {createMetricMutation.isPending ? "Saving..." : "Save Metrics"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={showActivityModal} onOpenChange={setShowActivityModal}>
              <DialogTrigger asChild>
                <Card className="health-metric-card cursor-pointer hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-wellness-green rounded-full flex items-center justify-center mb-3 mx-auto">
                          <Activity className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="font-semibold text-neutral-800 dark:text-neutral-200 mb-1">Log Activity</h3>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">Workouts, exercises, sports</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center">
                    <Activity className="w-5 h-5 mr-2 wellness-green" />
                    Log Activity
                  </DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleActivitySubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="activityType">Activity Type</Label>
                    <Input
                      id="activityType"
                      placeholder="Running, Swimming, Yoga, etc."
                      value={activityForm.activityType}
                      onChange={(e) => setActivityForm({...activityForm, activityType: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="duration">Duration (minutes)</Label>
                      <Input
                        id="duration"
                        type="number"
                        placeholder="30"
                        value={activityForm.duration}
                        onChange={(e) => setActivityForm({...activityForm, duration: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="intensity">Intensity</Label>
                      <Select 
                        value={activityForm.intensity} 
                        onValueChange={(value) => setActivityForm({...activityForm, intensity: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select intensity" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="activityCalories">Calories Burned (optional)</Label>
                    <Input
                      id="activityCalories"
                      type="number"
                      placeholder="250"
                      value={activityForm.caloriesBurned}
                      onChange={(e) => setActivityForm({...activityForm, caloriesBurned: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="notes">Notes (optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="How did you feel? Any observations?"
                      value={activityForm.notes}
                      onChange={(e) => setActivityForm({...activityForm, notes: e.target.value})}
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-wellness-green hover:bg-green-600"
                    disabled={createActivityMutation.isPending}
                  >
                    {createActivityMutation.isPending ? "Saving..." : "Log Activity"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Current Stats */}
          {latestMetric && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 health-blue mr-2" />
                  Latest Health Metrics
                  <span className="ml-2 text-sm text-neutral-600 dark:text-neutral-400 font-normal">
                    {new Date(latestMetric.date).toLocaleDateString()}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center">
                    <Footprints className="w-8 h-8 health-blue mx-auto mb-2" />
                    <div className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">
                      {latestMetric.steps?.toLocaleString() || '--'}
                    </div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">Steps</div>
                  </div>
                  <div className="text-center">
                    <Heart className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">
                      {latestMetric.heartRate || '--'}
                    </div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">BPM</div>
                  </div>
                  <div className="text-center">
                    <Moon className="w-8 h-8 calm-purple mx-auto mb-2" />
                    <div className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">
                      {latestMetric.sleepHours || '--'}
                    </div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">Hours</div>
                  </div>
                  <div className="text-center">
                    <Activity className="w-8 h-8 wellness-green mx-auto mb-2" />
                    <div className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">
                      {latestMetric.activeMinutes || '--'}
                    </div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">Active Min</div>
                  </div>
                  <div className="text-center">
                    <div className="w-8 h-8 mood-orange mx-auto mb-2 rounded-full flex items-center justify-center">🔥</div>
                    <div className="text-2xl font-bold text-neutral-800 dark:text-neutral-200">
                      {latestMetric.caloriesBurned || '--'}
                    </div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">Burned</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 wellness-green mr-2" />
                Recent Activities
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activities.length > 0 ? (
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="w-12 h-12 bg-wellness-green rounded-full flex items-center justify-center mr-4">
                        <Activity className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-neutral-800 dark:text-neutral-200">
                            {activity.activityType}
                          </h4>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getActivityColor(activity.intensity)}`}>
                            {activity.intensity}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {activity.duration} min
                          </span>
                          {activity.caloriesBurned && (
                            <span>🔥 {activity.caloriesBurned} cal</span>
                          )}
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(activity.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {activity.notes && (
                          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                            {activity.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200 mb-2">
                    No activities logged yet
                  </h3>
                  <p className="text-neutral-600 dark:text-neutral-400 mb-4">
                    Start tracking your workouts and physical activities
                  </p>
                  <Button
                    className="bg-wellness-green hover:bg-green-600"
                    onClick={() => setShowActivityModal(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Log Your First Activity
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
