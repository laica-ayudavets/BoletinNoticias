import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Download } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

interface NewsletterHistory {
  id: string;
  subject: string;
  recipients: number;
  sentAt: Date;
  status: "draft" | "sent" | "scheduled" | "failed";
  newsCount: number;
}

interface HistoryTableProps {
  history: NewsletterHistory[];
}

export function HistoryTable({ history }: HistoryTableProps) {
  const { toast } = useToast();

  const handlePreview = (id: string) => {
    const previewWindow = window.open(`/api/newsletters/${id}/preview`, '_blank');
    if (!previewWindow) {
      toast({
        title: "Error al previsualizar",
        description: "No se pudo abrir la ventana de previsualización. Verifica que las ventanas emergentes estén permitidas.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = async (id: string, subject: string) => {
    try {
      const response = await fetch(`/api/newsletters/${id}/preview`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Error desconocido' }));
        toast({
          title: "Error al descargar",
          description: errorData.message || `Error del servidor: ${response.status}`,
          variant: "destructive",
        });
        return;
      }
      
      const html = await response.text();
      
      const blob = new Blob([html], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const sanitizedFilename = subject
        .replace(/[^a-z0-9\s]/gi, '_')
        .replace(/\s+/g, '_')
        .replace(/_+/g, '_')
        .toLowerCase()
        .substring(0, 100);
      a.download = `${sanitizedFilename}.html`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Descarga exitosa",
        description: "El newsletter se descargó correctamente",
      });
    } catch (error) {
      console.error('Error downloading newsletter:', error);
      toast({
        title: "Error al descargar",
        description: "Ocurrió un error al intentar descargar el newsletter",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: NewsletterHistory["status"]) => {
    const variants = {
      draft: { variant: "secondary" as const, label: "Borrador" },
      sent: { variant: "default" as const, label: "Enviado" },
      scheduled: { variant: "secondary" as const, label: "Programado" },
      failed: { variant: "destructive" as const, label: "Fallido" },
    };
    const config = variants[status];
    return (
      <Badge variant={config.variant} data-testid={`badge-status-${status}`}>
        {config.label}
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Newsletters</CardTitle>
        <CardDescription>Revisa todos los newsletters enviados y programados</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {history.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 border rounded-lg hover-elevate transition-colors"
              data-testid={`history-item-${item.id}`}
            >
              <div className="flex-1 space-y-1">
                <h3 className="font-medium" data-testid={`text-subject-${item.id}`}>
                  {item.subject}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <span data-testid={`text-date-${item.id}`}>
                    {format(item.sentAt, "PPP 'a las' HH:mm", { locale: es })}
                  </span>
                  <span>•</span>
                  <span data-testid={`text-recipients-${item.id}`}>
                    {item.recipients} destinatarios
                  </span>
                  <span>•</span>
                  <span data-testid={`text-news-count-${item.id}`}>
                    {item.newsCount} noticias
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusBadge(item.status)}
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid={`button-view-${item.id}`}
                  onClick={() => handlePreview(item.id)}
                  title="Previsualizar newsletter"
                >
                  <Eye className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid={`button-download-${item.id}`}
                  onClick={() => handleDownload(item.id, item.subject)}
                  title="Descargar newsletter"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          {history.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No hay newsletters en el historial</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
