import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { NewsGrid } from "@/components/NewsGrid";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowRight, RefreshCw, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SearchConfiguration, ScrapedNews } from "@shared/schema";

export default function NewsPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedConfigId, setSelectedConfigId] = useState<string>("");
  const [selectedNewsIds, setSelectedNewsIds] = useState<Set<string>>(new Set());

  const { data: configs, isLoading: configsLoading } = useQuery<SearchConfiguration[]>({
    queryKey: ["/api/configs"],
  });

  const { data: news, isLoading: newsLoading } = useQuery<ScrapedNews[]>({
    queryKey: ["/api/news", selectedConfigId],
    enabled: !!selectedConfigId,
  });

  const searchMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/search", { configId: selectedConfigId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news", selectedConfigId] });
      toast({
        title: "Búsqueda completada",
        description: "Se encontraron nuevas noticias relevantes",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error al buscar noticias",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSearch = () => {
    if (!selectedConfigId) {
      toast({
        title: "Selecciona una configuración",
        description: "Debes seleccionar una configuración antes de buscar",
        variant: "destructive",
      });
      return;
    }
    searchMutation.mutate();
  };

  const handleCompose = () => {
    if (selectedNewsIds.size === 0) {
      toast({
        title: "Selecciona al menos una noticia",
        description: "Debes seleccionar noticias para crear un newsletter",
        variant: "destructive",
      });
      return;
    }
    
    const selectedNews = news?.filter(n => selectedNewsIds.has(n.id)) || [];
    localStorage.setItem('selectedNews', JSON.stringify(selectedNews));
    setLocation("/compose");
  };

  const handleToggleNews = (id: string) => {
    const newSelected = new Set(selectedNewsIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedNewsIds(newSelected);
  };

  const handleSelectAll = () => {
    if (newsWithFormatting.length > 0) {
      setSelectedNewsIds(new Set(newsWithFormatting.map(n => n.id)));
    }
  };

  const handleDeselectAll = () => {
    setSelectedNewsIds(new Set());
  };

  const newsWithFormatting = news?.map(item => ({
    id: item.id,
    title: item.title,
    url: item.url,
    source: item.source,
    date: new Date(item.createdAt),
    summary: item.aiSummary || item.scrapedContent?.substring(0, 200) || "Sin resumen disponible",
  })) || [];

  if (configsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando configuraciones...</p>
        </div>
      </div>
    );
  }

  if (!configs || configs.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Buscar Noticias</h1>
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <p className="text-lg font-medium">No tienes configuraciones de búsqueda</p>
            <p className="text-muted-foreground">
              Primero crea una configuración en el Panel Principal para comenzar a buscar noticias
            </p>
            <Button onClick={() => setLocation("/")} data-testid="button-go-dashboard">
              <Plus className="h-4 w-4 mr-2" />
              Ir al Panel Principal
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Buscar Noticias</h1>
          <p className="text-muted-foreground mt-1">
            Selecciona las noticias para incluir en tu newsletter
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedConfigId} onValueChange={setSelectedConfigId}>
            <SelectTrigger className="w-[250px]" data-testid="select-config">
              <SelectValue placeholder="Selecciona configuración" />
            </SelectTrigger>
            <SelectContent>
              {configs.map((config) => (
                <SelectItem key={config.id} value={config.id}>
                  {config.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="default"
            onClick={handleSearch}
            disabled={!selectedConfigId || searchMutation.isPending}
            data-testid="button-search"
          >
            {searchMutation.isPending ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Buscando...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Buscar Ahora
              </>
            )}
          </Button>
        </div>
      </div>

      {newsLoading && selectedConfigId && (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando noticias...</p>
          </div>
        </div>
      )}

      {!newsLoading && selectedConfigId && newsWithFormatting.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">
            No se encontraron noticias. Haz clic en "Buscar Ahora" para comenzar
          </p>
        </Card>
      )}

      {newsWithFormatting.length > 0 && (
        <>
          <NewsGrid 
            news={newsWithFormatting}
            selectedNews={selectedNewsIds}
            onToggleNews={handleToggleNews}
            onSelectAll={handleSelectAll}
            onDeselectAll={handleDeselectAll}
          />
          <div className="flex justify-end pt-4">
            <Button onClick={handleCompose} size="lg" data-testid="button-continue-compose">
              Continuar con Newsletter
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
