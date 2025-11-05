import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Trash2 } from "lucide-react";

interface Source {
  id: string;
  url: string;
  enabled: boolean;
}

export function ConfigurationForm() {
  const [period, setPeriod] = useState("7");
  const [topics, setTopics] = useState<string[]>(["tecnología", "inteligencia artificial"]);
  const [newTopic, setNewTopic] = useState("");
  const [sources, setSources] = useState<Source[]>([
    { id: "1", url: "https://elpais.com", enabled: true },
    { id: "2", url: "https://elmundo.es", enabled: true },
  ]);
  const [newSource, setNewSource] = useState("");

  const addTopic = () => {
    if (newTopic.trim() && !topics.includes(newTopic.trim())) {
      setTopics([...topics, newTopic.trim()]);
      setNewTopic("");
      console.log("Topic added:", newTopic.trim());
    }
  };

  const removeTopic = (topic: string) => {
    setTopics(topics.filter((t) => t !== topic));
    console.log("Topic removed:", topic);
  };

  const addSource = () => {
    if (newSource.trim()) {
      const newSourceObj = {
        id: Date.now().toString(),
        url: newSource.trim(),
        enabled: true,
      };
      setSources([...sources, newSourceObj]);
      setNewSource("");
      console.log("Source added:", newSourceObj);
    }
  };

  const removeSource = (id: string) => {
    setSources(sources.filter((s) => s.id !== id));
    console.log("Source removed:", id);
  };

  const toggleSource = (id: string) => {
    setSources(sources.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    ));
    console.log("Source toggled:", id);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Período de Búsqueda</CardTitle>
          <CardDescription>Selecciona el rango de fechas para buscar noticias</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger data-testid="select-period">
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Temas de Búsqueda</CardTitle>
          <CardDescription>Define los temas que te interesan</CardDescription>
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
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Agregar nuevo tema..."
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTopic()}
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
            {sources.map((source) => (
              <div
                key={source.id}
                className="flex items-center gap-2 p-3 rounded-lg border bg-card"
                data-testid={`source-${source.id}`}
              >
                <input
                  type="checkbox"
                  checked={source.enabled}
                  onChange={() => toggleSource(source.id)}
                  className="h-4 w-4"
                  data-testid={`checkbox-source-${source.id}`}
                />
                <span className="flex-1 font-mono text-sm">{source.url}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSource(source.id)}
                  data-testid={`button-remove-source-${source.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="https://ejemplo.com"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSource()}
              data-testid="input-new-source"
            />
            <Button onClick={addSource} size="icon" data-testid="button-add-source">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
