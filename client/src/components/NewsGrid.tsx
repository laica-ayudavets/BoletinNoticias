import { useState } from "react";
import { NewsCard } from "./NewsCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  date: Date;
  summary: string;
}

interface NewsGridProps {
  news: NewsItem[];
}

export function NewsGrid({ news }: NewsGridProps) {
  const [selectedNews, setSelectedNews] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState("date");
  const [filterSource, setFilterSource] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const toggleNews = (id: string) => {
    const newSelected = new Set(selectedNews);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedNews(newSelected);
    console.log("News toggled:", id, "Total selected:", newSelected.size);
  };

  const selectAll = () => {
    setSelectedNews(new Set(filteredNews.map((n) => n.id)));
    console.log("All news selected");
  };

  const deselectAll = () => {
    setSelectedNews(new Set());
    console.log("All news deselected");
  };

  const sources = Array.from(new Set(news.map((n) => n.source)));

  const filteredNews = news
    .filter((n) => filterSource === "all" || n.source === filterSource)
    .filter((n) =>
      searchQuery
        ? n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          n.summary.toLowerCase().includes(searchQuery.toLowerCase())
        : true
    )
    .sort((a, b) => {
      if (sortBy === "date") {
        return b.date.getTime() - a.date.getTime();
      }
      return 0;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" data-testid="badge-total-news">
            {filteredNews.length} noticias encontradas
          </Badge>
          <Badge variant="outline" data-testid="badge-selected-news">
            {selectedNews.size} seleccionadas
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={selectAll} data-testid="button-select-all">
            Seleccionar todo
          </Button>
          <Button variant="outline" size="sm" onClick={deselectAll} data-testid="button-deselect-all">
            Deseleccionar todo
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar en noticias..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={filterSource} onValueChange={setFilterSource}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-source">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las fuentes</SelectItem>
            {sources.map((source) => (
              <SelectItem key={source} value={source}>
                {source}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Más recientes</SelectItem>
            <SelectItem value="relevance">Más relevantes</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredNews.map((item) => (
          <NewsCard
            key={item.id}
            {...item}
            selected={selectedNews.has(item.id)}
            onToggle={toggleNews}
          />
        ))}
      </div>

      {filteredNews.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No se encontraron noticias con los filtros seleccionados</p>
        </div>
      )}
    </div>
  );
}
