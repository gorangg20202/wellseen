import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import CheckIn from "@/pages/check-in";
import DailyCheckIn from "@/pages/daily-check-in";
import ScrollSite from "@/pages/scroll-site";
import TestCheckin from "@/pages/test-checkin";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/check-in" component={CheckIn} />
      <Route path="/daily" component={DailyCheckIn} />
      <Route path="/scroll" component={ScrollSite} />
      <Route path="/test-supabase" component={TestCheckin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
