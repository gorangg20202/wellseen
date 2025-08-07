import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Clock, Heart, Activity, Pill, Moon } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

// Survey response schema
const surveySchema = z.object({
  mood: z.number().min(1).max(5),
  moodNotes: z.string().optional(),
  sleepHours: z.number().min(0).max(24),
  sleepQuality: z.number().min(1).max(5),
  sleepNotes: z.string().optional(),
  exerciseMinutes: z.number().min(0).max(600),
  exerciseType: z.string().optional(),
  exerciseNotes: z.string().optional(),
  medications: z.array(z.object({
    id: z.string(),
    name: z.string(),
    taken: z.boolean(),
    time: z.string().optional(),
  })),
});

type SurveyFormData = z.infer<typeof surveySchema>;

const moodLabels = ["Very Bad", "Bad", "Okay", "Good", "Excellent"];
const sleepQualityLabels = ["Very Poor", "Poor", "Fair", "Good", "Excellent"];

export default function DailySurvey() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [isCompleted, setIsCompleted] = useState(false);

  // Check if survey already completed today
  const { data: surveyStatus } = useQuery({
    queryKey: ["/api/survey/status"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Get user's active medications
  const { data: medications = [] } = useQuery({
    queryKey: ["/api/medications"],
    enabled: isAuthenticated,
    retry: false,
  });

  const form = useForm<SurveyFormData>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      mood: 3,
      moodNotes: "",
      sleepHours: 8,
      sleepQuality: 3,
      sleepNotes: "",
      exerciseMinutes: 0,
      exerciseType: "",
      exerciseNotes: "",
      medications: medications.map((med: any) => ({
        id: med.id,
        name: med.name,
        taken: false,
        time: "",
      })),
    },
  });

  // Update medications when they load
  useEffect(() => {
    if (medications.length > 0) {
      form.setValue(
        "medications",
        medications.map((med: any) => ({
          id: med.id,
          name: med.name,
          taken: false,
          time: "",
        }))
      );
    }
  }, [medications, form]);

  // Check if already completed today
  useEffect(() => {
    if (surveyStatus?.completed) {
      setIsCompleted(true);
    }
  }, [surveyStatus]);

  const submitSurvey = useMutation({
    mutationFn: async (data: SurveyFormData) => {
      // Submit mood entry
      await apiRequest("/api/mood-entries", {
        method: "POST",
        body: JSON.stringify({
          rating: data.mood,
          notes: data.moodNotes,
        }),
      });

      // Submit sleep data as health metric
      await apiRequest("/api/health-metrics", {
        method: "POST",
        body: JSON.stringify({
          metricType: "sleep",
          value: data.sleepHours,
          unit: "hours",
          notes: `Quality: ${data.sleepQuality}/5. ${data.sleepNotes}`,
        }),
      });

      // Submit exercise activity
      if (data.exerciseMinutes > 0) {
        await apiRequest("/api/activities", {
          method: "POST",
          body: JSON.stringify({
            activityType: data.exerciseType || "exercise",
            duration: data.exerciseMinutes,
            notes: data.exerciseNotes,
          }),
        });
      }

      // Submit medication logs
      for (const med of data.medications) {
        if (med.taken) {
          await apiRequest("/api/medication-logs", {
            method: "POST",
            body: JSON.stringify({
              medicationId: med.id,
              takenAt: med.time ? new Date(`${new Date().toDateString()} ${med.time}`) : new Date(),
              notes: "",
            }),
          });
        }
      }

      // Mark survey as completed for today
      await apiRequest("/api/survey/complete", {
        method: "POST",
        body: JSON.stringify({
          date: new Date().toISOString().split('T')[0],
        }),
      });
    },
    onSuccess: () => {
      toast({
        title: "Daily Survey Completed!",
        description: "Your health data has been recorded. Great job staying on track!",
      });
      setIsCompleted(true);
      queryClient.invalidateQueries();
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
        description: "Failed to submit survey. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle authentication
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="container mx-auto p-4 max-w-2xl">
        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Survey Completed!</CardTitle>
            <CardDescription>
              You've already completed today's health survey. Come back tomorrow for your next check-in.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Don't forget to log your meals throughout the day using the nutrition tracker!
            </p>
            <Button onClick={() => window.location.href = "/"}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Daily Health Check-in</h1>
        <p className="text-muted-foreground">
          Take a few minutes to track your daily wellness metrics
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => submitSurvey.mutate(data))} className="space-y-6">
          {/* Mood Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                Mood Check-in
              </CardTitle>
              <CardDescription>How are you feeling today?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="mood"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mood Rating</FormLabel>
                    <FormControl>
                      <div className="space-y-3">
                        <Slider
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                          min={1}
                          max={5}
                          step={1}
                          className="w-full"
                        />
                        <div className="flex justify-between text-sm text-muted-foreground">
                          {moodLabels.map((label, i) => (
                            <span key={i} className={field.value === i + 1 ? "font-medium text-foreground" : ""}>
                              {label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="moodNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="What's affecting your mood today?"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Sleep Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Moon className="w-5 h-5 text-blue-500" />
                Sleep Quality
              </CardTitle>
              <CardDescription>How did you sleep last night?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="sleepHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hours of Sleep</FormLabel>
                    <FormControl>
                      <div className="space-y-3">
                        <Slider
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                          min={0}
                          max={12}
                          step={0.5}
                          className="w-full"
                        />
                        <div className="text-center font-medium">
                          {field.value} hours
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sleepQuality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sleep Quality</FormLabel>
                    <FormControl>
                      <div className="space-y-3">
                        <Slider
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                          min={1}
                          max={5}
                          step={1}
                          className="w-full"
                        />
                        <div className="flex justify-between text-sm text-muted-foreground">
                          {sleepQualityLabels.map((label, i) => (
                            <span key={i} className={field.value === i + 1 ? "font-medium text-foreground" : ""}>
                              {label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sleepNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sleep Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any factors that affected your sleep?"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Exercise Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-green-500" />
                Physical Activity
              </CardTitle>
              <CardDescription>Track your exercise and movement</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="exerciseMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exercise Duration (minutes)</FormLabel>
                    <FormControl>
                      <div className="space-y-3">
                        <Slider
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                          min={0}
                          max={180}
                          step={5}
                          className="w-full"
                        />
                        <div className="text-center font-medium">
                          {field.value} minutes
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="exerciseType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Activity Type (Optional)</FormLabel>
                    <FormControl>
                      <input
                        type="text"
                        placeholder="e.g., Walking, Running, Yoga, Strength Training"
                        className="w-full px-3 py-2 border border-input bg-background rounded-md"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="exerciseNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exercise Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="How did the exercise feel? Any achievements?"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Medications Section */}
          {medications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="w-5 h-5 text-purple-500" />
                  Medications & Supplements
                </CardTitle>
                <CardDescription>Check off what you've taken today</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {medications.map((medication: any, index: number) => (
                    <div key={medication.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FormField
                          control={form.control}
                          name={`medications.${index}.taken`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <input
                                  type="checkbox"
                                  checked={field.value}
                                  onChange={field.onChange}
                                  className="h-4 w-4"
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <div>
                          <p className="font-medium">{medication.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {medication.dosage} - {medication.frequency}
                          </p>
                        </div>
                      </div>
                      
                      <FormField
                        control={form.control}
                        name={`medications.${index}.time`}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <input
                                type="time"
                                {...field}
                                className="px-2 py-1 border rounded text-sm"
                                disabled={!form.watch(`medications.${index}.taken`)}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Separator />

          <div className="flex justify-end space-x-3">
            <Button 
              type="submit" 
              disabled={submitSurvey.isPending}
              className="min-w-32"
            >
              {submitSurvey.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Submitting...
                </div>
              ) : (
                "Complete Survey"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}