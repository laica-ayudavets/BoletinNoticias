import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ConfigurationForm } from "@/components/ConfigurationForm";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Trash2, Edit, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SearchConfiguration } from "@shared/schema";

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [editingConfig, setEditingConfig] = useState<SearchConfiguration | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data: configs, isLoading } = useQuery<SearchConfiguration[]>({
    queryKey: ["/api/configs"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/configs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/configs"] });
      toast({
        title: "Configuración eliminada",
        description: "La configuración se eliminó correctamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error al eliminar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEdit = (config: SearchConfiguration) => {
    setEditingConfig(config);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta configuración?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingConfig(null);
  };

  const handleSearch = () => {
    setLocation("/news");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Panel Principal</h1>
          <p className="text-muted-foreground mt-1">
            Gestiona tus configuraciones de búsqueda de noticias
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} data-testid="button-new-config">
          <Plus className="h-4 w-4 mr-2" />
          Nueva Configuración
        </Button>
      </div>

      {showForm && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              {editingConfig ? "Editar Configuración" : "Nueva Configuración"}
            </h2>
            <Button variant="ghost" size="sm" onClick={handleFormClose}>
              Cancelar
            </Button>
          </div>
          <ConfigurationForm
            existingConfig={editingConfig || undefined}
            onSuccess={handleFormClose}
          />
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando configuraciones...</p>
          </div>
        </div>
      ) : configs && configs.length > 0 ? (
        <div className="grid gap-4">
          {configs.map((config) => (
            <Card key={config.id} className="p-6 hover-elevate transition-all">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{config.name}</h3>
                    <Badge variant={config.isActive ? "default" : "secondary"}>
                      {config.isActive ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    Periodo: {config.periodDays} días
                  </p>
                  <div className="space-y-2">
                    {config.topics && config.topics.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-1">Temas:</p>
                        <div className="flex flex-wrap gap-2">
                          {config.topics.map((topic, idx) => (
                            <Badge key={idx} variant="outline">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {config.sources && Array.isArray(config.sources) && config.sources.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-1">Fuentes:</p>
                        <div className="flex flex-wrap gap-2">
                          {(config.sources as Array<{ url: string; enabled: boolean }>)
                            .filter((s) => s.enabled)
                            .map((source, idx) => (
                              <Badge key={idx} variant="outline">
                                {new URL(source.url).hostname}
                              </Badge>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(config)}
                    data-testid={`button-edit-${config.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(config.id)}
                    data-testid={`button-delete-${config.id}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <p className="text-lg font-medium">No tienes configuraciones</p>
            <p className="text-muted-foreground">
              Crea tu primera configuración para comenzar a buscar noticias
            </p>
            <Button onClick={() => setShowForm(true)} data-testid="button-create-first">
              <Plus className="h-4 w-4 mr-2" />
              Crear Primera Configuración
            </Button>
          </div>
        </Card>
      )}

      {configs && configs.length > 0 && !showForm && (
        <div className="flex justify-end pt-4">
          <Button onClick={handleSearch} size="lg" data-testid="button-search-news">
            <Search className="h-5 w-5 mr-2" />
            Ir a Buscar Noticias
          </Button>
        </div>
      )}
    </div>
  );
}
