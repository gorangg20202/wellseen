import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Home, 
  Activity, 
  ClipboardList,
  Camera, 
  Users, 
  User,
  Bell,
  Menu,
  Heart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

interface NavigationProps {
  isMobile?: boolean;
}

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/daily-survey", label: "Mood Tracking", icon: ClipboardList },
  { path: "/tracking", label: "Activity Log", icon: Activity },
];

export function MobileNavigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 z-50 md:hidden">
      <div className="flex justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <Link key={item.path} href={item.path}>
              <button className={cn(
                "flex flex-col items-center p-2 text-neutral-600 dark:text-neutral-400",
                isActive && "health-blue"
              )}>
                <Icon className="w-5 h-5 mb-1" />
                <span className="text-xs">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function DesktopSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  return (
    <aside className="hidden md:fixed md:left-0 md:top-0 md:h-full md:w-64 md:bg-white dark:md:bg-gray-900 md:border-r md:border-gray-200 dark:md:border-gray-700 md:flex md:flex-col z-40">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 wellseen-bg rounded-full flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold wellseen-primary">Wellseen</h1>
        </div>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">AI-Powered Wellness</p>
      </div>
      
      <nav className="flex-1 p-4 sidebar-scroll overflow-y-auto">
        <div className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <Link key={item.path} href={item.path} className={cn(
                "flex items-center px-4 py-3 rounded-lg transition-colors",
                isActive 
                  ? "health-blue bg-blue-50 dark:bg-blue-900/20" 
                  : "text-neutral-600 dark:text-neutral-400 hover:bg-gray-50 dark:hover:bg-gray-800"
              )}>
                <Icon className="w-5 h-5 mr-3" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      
      {user && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            {(user as any)?.profileImageUrl ? (
              <img 
                src={(user as any).profileImageUrl} 
                alt="User profile" 
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-health-blue text-white flex items-center justify-center">
                {((user as any)?.firstName?.[0] || (user as any)?.email?.[0] || 'U').toUpperCase()}
              </div>
            )}
            <div className="ml-3">
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                {(user as any)?.firstName || (user as any)?.email?.split('@')[0] || 'User'}
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">Premium Member</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

interface TopNavigationProps {
  user?: any;
  onNotificationClick?: () => void;
  notificationCount?: number;
}

export function TopNavigation({ user, onNotificationClick, notificationCount = 0 }: TopNavigationProps) {
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="flex-1 md:flex-none">
          <h1 className="text-xl md:text-2xl font-bold text-neutral-800 dark:text-neutral-200">
            Good morning, <span className="health-blue">{(user as any)?.firstName || 'there'}!</span>
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1 text-sm md:text-base">
            Here's your health overview for today
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            className="relative"
            onClick={onNotificationClick}
          >
            <Bell className="w-5 h-5" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-alert-red text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {notificationCount}
              </span>
            )}
          </Button>
          
          <div className="md:hidden">
            {(user as any)?.profileImageUrl ? (
              <img 
                src={(user as any).profileImageUrl} 
                alt="User profile" 
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-health-blue text-white flex items-center justify-center">
                {((user as any)?.firstName?.[0] || (user as any)?.email?.[0] || 'U').toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
