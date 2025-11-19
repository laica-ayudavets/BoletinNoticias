import { Switch, Route, useLocation } from "wouter";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider, useMutation } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";
import DashboardPage from "@/pages/DashboardPage";
import NewsPage from "@/pages/NewsPage";
import ComposePage from "@/pages/ComposePage";
import HistoryPage from "@/pages/HistoryPage";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={DashboardPage} />
          <Route path="/news" component={NewsPage} />
          <Route path="/compose" component={ComposePage} />
          <Route path="/history" component={HistoryPage} />
          <Route path="/settings" component={DashboardPage} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthWrapper />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function AuthWrapper() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  if (isLoading || !isAuthenticated) {
    return <Router />;
  }

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <AuthenticatedHeader user={user} />
          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto">
              <Router />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AuthenticatedHeader({ user }: { user: any }) {
  return (
    <header className="flex items-center justify-between p-4 border-b">
      <div className="flex items-center gap-4">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        {user && (
          <div className="text-sm text-muted-foreground" data-testid="text-user-name">
            {user.firstName} {user.lastName}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <LogoutButton />
        <ThemeToggle />
      </div>
    </header>
  );
}

function LogoutButton() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/logout", {});
      // apiRequest already throws on !response.ok
      // Try to parse JSON, if empty body just return success
      try {
        return await response.json();
      } catch {
        return { success: true };
      }
    },
    onSuccess: async () => {
      // Clear all cached data
      await queryClient.clear();
      
      toast({
        title: "Sesión cerrada",
        description: "Has cerrado sesión exitosamente",
      });
      
      // Navigate to home page using wouter
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo cerrar la sesión",
        variant: "destructive",
      });
    },
  });

  return (
    <button
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
      className="text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded hover-elevate disabled:opacity-50"
      data-testid="button-logout"
    >
      {logoutMutation.isPending ? "Cerrando..." : "Cerrar Sesión"}
    </button>
  );
}

export default App;
