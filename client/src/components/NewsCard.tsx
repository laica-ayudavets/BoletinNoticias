import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface NewsCardProps {
  id: string;
  title: string;
  url: string;
  source: string;
  date: Date;
  summary: string;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function NewsCard({ id, title, url, source, date, summary, selected, onToggle }: NewsCardProps) {
  return (
    <Card className="hover-elevate transition-colors" data-testid={`card-news-${id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={selected}
            onCheckedChange={() => onToggle(id)}
            className="mt-1"
            data-testid={`checkbox-news-${id}`}
          />
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-medium leading-tight line-clamp-2">
                {title}
              </h3>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs" data-testid={`badge-source-${id}`}>
                {source}
              </Badge>
              <span className="text-xs text-muted-foreground" data-testid={`text-date-${id}`}>
                {formatDistanceToNow(date, { addSuffix: true, locale: es })}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground italic line-clamp-3" data-testid={`text-summary-${id}`}>
          {summary}
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          data-testid={`link-read-more-${id}`}
        >
          Leer artículo completo
          <ExternalLink className="h-3 w-3" />
        </a>
      </CardContent>
    </Card>
  );
}
