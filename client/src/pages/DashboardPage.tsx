import { ConfigurationForm } from "@/components/ConfigurationForm";
import { Button } from "@/components/ui/button";
import { Search, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

export default function DashboardPage() {
  const [, setLocation] = useLocation();

  const handleSearch = () => {
    console.log("Starting news search...");
    setLocation("/news");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Panel de Configuración</h1>
        <p className="text-muted-foreground mt-1">
          Define los parámetros de búsqueda para tu newsletter
        </p>
      </div>

      <ConfigurationForm />

      <div className="flex gap-4 pt-4">
        <Button onClick={handleSearch} size="lg" className="flex-1" data-testid="button-search-news">
          <Search className="h-5 w-5 mr-2" />
          Buscar Noticias
        </Button>
        <Button variant="outline" size="lg" className="flex-1" data-testid="button-ai-search">
          <Sparkles className="h-5 w-5 mr-2" />
          Búsqueda con IA
        </Button>
      </div>
    </div>
  );
}
