import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export function NotificationBar() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Get notifications
  const { data: notifications = [] } = useQuery({
    queryKey: ["/api/notifications"],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Check every 30 seconds
  });

  const markAsRead = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(`/api/notifications/${id}/read`, { method: "PUT" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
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
        description: "Failed to mark notification as read",
        variant: "destructive",
      });
    },
  });

  // Schedule nutrition notifications mutation
  const scheduleNotifications = useMutation({
    mutationFn: async () => {
      await apiRequest("/api/nutrition-notifications/schedule", { method: "POST" });
    },
    onSuccess: () => {
      toast({
        title: "Notifications Scheduled",
        description: "You'll receive meal reminders throughout the day!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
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
        description: "Failed to schedule notifications",
        variant: "destructive",
      });
    },
  });

  if (!isAuthenticated || !notifications.length) {
    return null;
  }

  const unreadNotifications = notifications.filter((n: any) => !n.isRead);

  return (
    <div className="space-y-2">
      {/* Schedule notifications button */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium text-blue-900">Nutrition Reminders</p>
                <p className="text-sm text-blue-700">Get notified for meal times</p>
              </div>
            </div>
            <Button
              onClick={() => scheduleNotifications.mutate()}
              disabled={scheduleNotifications.isPending}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700"
            >
              {scheduleNotifications.isPending ? "Scheduling..." : "Enable"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Active notifications */}
      {unreadNotifications.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            <span className="text-sm font-medium">Notifications</span>
            <Badge variant="secondary">{unreadNotifications.length}</Badge>
          </div>
          
          {unreadNotifications.slice(0, 3).map((notification: any) => (
            <Card key={notification.id} className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-yellow-900">{notification.title}</span>
                      <Badge variant="outline" className="text-xs">
                        {notification.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-yellow-800">{notification.message}</p>
                    {notification.scheduledFor && (
                      <p className="text-xs text-yellow-600 mt-1">
                        Scheduled for: {new Date(notification.scheduledFor).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markAsRead.mutate(notification.id)}
                    disabled={markAsRead.isPending}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}