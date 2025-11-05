import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Trash2 } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SearchConfiguration } from "@shared/schema";

interface Source {
  url: string;
  enabled: boolean;
}

interface ConfigurationFormProps {
  existingConfig?: SearchConfiguration;
  onSuccess?: () => void;
}

export function ConfigurationForm({ existingConfig, onSuccess }: ConfigurationFormProps) {
  const { toast } = useToast();
  const [name, setName] = useState(existingConfig?.name || "");
  const [period, setPeriod] = useState(existingConfig?.periodDays?.toString() || "7");
  const [topics, setTopics] = useState<string[]>(existingConfig?.topics || []);
  const [newTopic, setNewTopic] = useState("");
  const [sources, setSources] = useState<Source[]>(
    (existingConfig?.sources as Source[]) || []
  );
  const [newSource, setNewSource] = useState("");

  useEffect(() => {
    if (existingConfig) {
      setName(existingConfig.name);
      setPeriod(existingConfig.periodDays.toString());
      setTopics(existingConfig.topics || []);
      setSources((existingConfig.sources as Source[]) || []);
    }
  }, [existingConfig]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = {
        name,
        periodDays: parseInt(period),
        topics,
        sources,
        isActive: true,
      };

      if (existingConfig) {
        return await apiRequest("PATCH", `/api/configs/${existingConfig.id}`, data);
      } else {
        return await apiRequest("POST", "/api/configs", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/configs"] });
      toast({
        title: existingConfig ? "Configuración actualizada" : "Configuración creada",
        description: existingConfig
          ? "Los cambios se guardaron correctamente"
          : "La configuración se creó correctamente",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error al guardar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addTopic = () => {
    if (newTopic.trim() && !topics.includes(newTopic.trim())) {
      setTopics([...topics, newTopic.trim()]);
      setNewTopic("");
    }
  };

  const removeTopic = (topic: string) => {
    setTopics(topics.filter((t) => t !== topic));
  };

  const addSource = () => {
    if (newSource.trim()) {
      try {
        new URL(newSource.trim());
        const newSourceObj = {
          url: newSource.trim(),
          enabled: true,
        };
        setSources([...sources, newSourceObj]);
        setNewSource("");
      } catch {
        toast({
          title: "URL inválida",
          description: "Por favor ingresa una URL válida",
          variant: "destructive",
        });
      }
    }
  };

  const removeSource = (url: string) => {
    setSources(sources.filter((s) => s.url !== url));
  };

  const toggleSource = (url: string) => {
    setSources(sources.map((s) =>
      s.url === url ? { ...s, enabled: !s.enabled } : s
    ));
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast({
        title: "Nombre requerido",
        description: "Por favor ingresa un nombre para la configuración",
        variant: "destructive",
      });
      return;
    }

    if (sources.length === 0) {
      toast({
        title: "Fuentes requeridas",
        description: "Agrega al menos una fuente de noticias",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Información General</CardTitle>
          <CardDescription>Define el nombre y período de búsqueda</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="config-name">Nombre de la Configuración</Label>
            <Input
              id="config-name"
              placeholder="Ej: Noticias de Tecnología"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="input-config-name"
            />
          </div>
          <div>
            <Label htmlFor="period">Período de Búsqueda</Label>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger id="period" data-testid="select-period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Último día</SelectItem>
                <SelectItem value="3">Últimos 3 días</SelectItem>
                <SelectItem value="7">Últimos 7 días</SelectItem>
                <SelectItem value="14">Últimos 14 días</SelectItem>
                <SelectItem value="30">Últimos 30 días</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Temas de Búsqueda</CardTitle>
          <CardDescription>Define los temas que te interesan (opcional)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {topics.map((topic) => (
              <Badge key={topic} variant="secondary" className="gap-1" data-testid={`badge-topic-${topic}`}>
                {topic}
                <button
                  onClick={() => removeTopic(topic)}
                  className="ml-1 hover:bg-destructive/20 rounded-full"
                  data-testid={`button-remove-topic-${topic}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {topics.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Sin filtros de temas se buscarán todas las noticias
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Agregar nuevo tema..."
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTopic())}
              data-testid="input-new-topic"
            />
            <Button onClick={addTopic} size="icon" data-testid="button-add-topic">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fuentes de Noticias</CardTitle>
          <CardDescription>Gestiona las URLs de donde extraer noticias</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {sources.map((source, idx) => (
              <div
                key={source.url}
                className="flex items-center gap-2 p-3 rounded-lg border bg-card"
                data-testid={`source-${idx}`}
              >
                <input
                  type="checkbox"
                  checked={source.enabled}
                  onChange={() => toggleSource(source.url)}
                  className="h-4 w-4"
                  data-testid={`checkbox-source-${idx}`}
                />
                <span className="flex-1 font-mono text-sm truncate">{source.url}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSource(source.url)}
                  data-testid={`button-remove-source-${idx}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {sources.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No hay fuentes configuradas. Agrega al menos una.
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="https://ejemplo.com"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSource())}
              data-testid="input-new-source"
            />
            <Button onClick={addSource} size="icon" data-testid="button-add-source">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          size="lg"
          onClick={handleSave}
          disabled={saveMutation.isPending}
          data-testid="button-save-config"
        >
          {saveMutation.isPending ? "Guardando..." : existingConfig ? "Actualizar" : "Guardar Configuración"}
        </Button>
      </div>
    </div>
  );
}
