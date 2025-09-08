import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/components/ThemeProvider";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import SiteCreation from "@/pages/SiteCreation";
import SiteEditor from "@/pages/SiteEditor";
import ShopManager from "@/pages/ShopManager";
import Chat from "@/pages/Chat";
import Subscribe from "@/pages/Subscribe";
import AIMonitoring from "@/pages/AIMonitoring";
import AppManager from "@/pages/AppManager";
import AdminPanel from "@/pages/AdminPanel";
import CanvaEditor from "@/pages/CanvaEditor";
import IntelligentAssistant from "@/components/IntelligentAssistant";
import WixLikeHome from "@/pages/WixLikeHome";
import SiteBuilderEditor from "@/pages/SiteBuilderEditor";
import NotFound from "@/pages/not-found";
import CookiePolicy from "@/pages/legal/CookiePolicy";
import TermsOfService from "@/pages/legal/TermsOfService";
import PrivacyPolicy from "@/pages/legal/PrivacyPolicy";
import LegalNotices from "@/pages/legal/LegalNotices";
import { CookieBanner } from "@/components/CookieBanner";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <Switch>
      {/* Pages légales accessibles à tous */}
      <Route path="/legal/cookies" component={CookiePolicy} />
      <Route path="/legal/terms" component={TermsOfService} />
      <Route path="/legal/privacy" component={PrivacyPolicy} />
      <Route path="/legal/notices" component={LegalNotices} />
      
      {!isAuthenticated ? (
        <Route path="/" component={WixLikeHome} />
      ) : (
        <>
          <Route path="/" component={WixLikeHome} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/chat" component={Chat} />
          <Route path="/subscribe/:planId" component={Subscribe} />
          <Route path="/create/choose-pack" component={SiteCreation} />
          <Route path="/create/generator/:siteId" component={SiteCreation} />
          <Route path="/site/:id/edit" component={(params: any) => <SiteBuilderEditor siteId={params.id} />} />
          <Route path="/site/:id/canva" component={(params: any) => <CanvaEditor siteId={params.id} />} />
          <Route path="/site/:id/shop" component={ShopManager} />
          <Route path="/ai-monitoring" component={AIMonitoring} />
          <Route path="/ai-assistant" component={IntelligentAssistant} />
          <Route path="/app-manager" component={AppManager} />
          <Route path="/admin" component={AdminPanel} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="dark" storageKey="webisium-ui-theme">
          <TooltipProvider>
            <Toaster />
            <Router />
            <CookieBanner />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
