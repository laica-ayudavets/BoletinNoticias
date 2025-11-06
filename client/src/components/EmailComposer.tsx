import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Send, Clock, Eye, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import type { ScrapedNews } from "@shared/schema";

export function EmailComposer() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState("Newsletter Semanal");
  const [showPreview, setShowPreview] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState("");
  const [selectedNews, setSelectedNews] = useState<ScrapedNews[]>([]);

  useEffect(() => {
    const newsData = localStorage.getItem('selectedNews');
    if (newsData) {
      try {
        const parsed = JSON.parse(newsData);
        setSelectedNews(parsed);
      } catch (e) {
        console.error("Error parsing selected news:", e);
      }
    }
  }, []);

  const createNewsletterMutation = useMutation({
    mutationFn: async (data: { subject: string; recipients: string[]; selectedNewsIds: string[]; status: string; scheduledFor?: string }) => {
      const response = await apiRequest("POST", "/api/newsletters", data);
      return response.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Error al crear newsletter",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const sendNewsletterMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/newsletters/${id}/send`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Newsletter enviado",
        description: "El newsletter se envió exitosamente",
      });
      localStorage.removeItem('selectedNews');
      setLocation("/history");
    },
    onError: (error: Error) => {
      toast({
        title: "Error al enviar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const scheduleNewsletterMutation = useMutation({
    mutationFn: async ({ id, scheduledFor }: { id: string; scheduledFor: string }) => {
      const response = await apiRequest("POST", `/api/newsletters/${id}/schedule`, { scheduledFor });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Newsletter programado",
        description: "El newsletter se programó exitosamente",
      });
      localStorage.removeItem('selectedNews');
      setLocation("/history");
    },
    onError: (error: Error) => {
      toast({
        title: "Error al programar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSend = async () => {
    if (!recipients.trim()) {
      toast({
        title: "Falta información",
        description: "Debes agregar al menos un destinatario",
        variant: "destructive",
      });
      return;
    }

    if (selectedNews.length === 0) {
      toast({
        title: "Sin noticias",
        description: "No hay noticias seleccionadas para enviar",
        variant: "destructive",
      });
      return;
    }

    const recipientList = recipients.split(',').map(r => r.trim()).filter(r => r);
    const newsIds = selectedNews.map(n => n.id);

    try {
      const newsletter = await createNewsletterMutation.mutateAsync({
        subject,
        recipients: recipientList,
        selectedNewsIds: newsIds,
        status: 'draft',
      });

      await sendNewsletterMutation.mutateAsync(newsletter.id);
    } catch (error) {
      console.error("Error sending newsletter:", error);
    }
  };

  const handleSchedule = () => {
    if (!recipients.trim()) {
      toast({
        title: "Falta información",
        description: "Debes agregar al menos un destinatario",
        variant: "destructive",
      });
      return;
    }

    if (selectedNews.length === 0) {
      toast({
        title: "Sin noticias",
        description: "No hay noticias seleccionadas para programar",
        variant: "destructive",
      });
      return;
    }

    setShowScheduleDialog(true);
  };

  const confirmSchedule = async () => {
    if (!scheduledDateTime) {
      toast({
        title: "Falta información",
        description: "Debes seleccionar una fecha y hora",
        variant: "destructive",
      });
      return;
    }

    const scheduledDate = new Date(scheduledDateTime);
    const now = new Date();
    
    if (scheduledDate <= now) {
      toast({
        title: "Fecha inválida",
        description: "La fecha programada debe ser en el futuro",
        variant: "destructive",
      });
      return;
    }

    const recipientList = recipients.split(',').map(r => r.trim()).filter(r => r);
    const newsIds = selectedNews.map(n => n.id);

    try {
      const newsletter = await createNewsletterMutation.mutateAsync({
        subject,
        recipients: recipientList,
        selectedNewsIds: newsIds,
        status: 'draft',
      });

      await scheduleNewsletterMutation.mutateAsync({
        id: newsletter.id,
        scheduledFor: scheduledDateTime,
      });

      setShowScheduleDialog(false);
    } catch (error) {
      console.error("Error scheduling newsletter:", error);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configuración del Email</CardTitle>
          <CardDescription>Define los destinatarios y el asunto del newsletter</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipients">Destinatarios</Label>
            <Input
              id="recipients"
              placeholder="email1@ejemplo.com, email2@ejemplo.com"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
              data-testid="input-recipients"
            />
            <p className="text-xs text-muted-foreground">
              Separa múltiples emails con comas
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Asunto</Label>
            <Input
              id="subject"
              placeholder="Título del newsletter..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              data-testid="input-subject"
            />
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" data-testid="badge-news-count">
              {selectedNews.length} noticias seleccionadas
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Vista Previa del Email</CardTitle>
              <CardDescription>Previsualiza cómo se verá el newsletter</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              data-testid="button-toggle-preview"
            >
              <Eye className="h-4 w-4 mr-2" />
              {showPreview ? "Ocultar" : "Mostrar"} Vista Previa
            </Button>
          </div>
        </CardHeader>
        {showPreview && (
          <CardContent>
            <div className="border rounded-lg p-6 bg-card space-y-4">
              <div className="border-b pb-4">
                <h2 className="text-2xl font-bold">{subject}</h2>
                <p className="text-sm text-muted-foreground mt-2">
                  Newsletter generado automáticamente
                </p>
              </div>

              <div className="space-y-4">
                {selectedNews.length > 0 ? (
                  selectedNews.map((news, idx) => (
                    <div key={idx} className="border-l-4 border-primary pl-4">
                      <h3 className="font-semibold mb-2">{news.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {news.aiSummary || news.scrapedContent?.substring(0, 200) || "Sin resumen disponible"}
                      </p>
                      <a href={news.url} className="text-sm text-primary hover:underline">
                        Leer más →
                      </a>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4">
                    No hay noticias seleccionadas
                  </p>
                )}
              </div>

              <div className="border-t pt-4 text-xs text-muted-foreground">
                <p>Este newsletter fue generado automáticamente por Newsletter AI</p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      <div className="flex gap-4">
        <Button 
          onClick={handleSend} 
          className="flex-1" 
          data-testid="button-send-now"
          disabled={sendNewsletterMutation.isPending || createNewsletterMutation.isPending}
        >
          <Send className="h-4 w-4 mr-2" />
          {sendNewsletterMutation.isPending ? "Enviando..." : "Enviar Ahora"}
        </Button>
        <Button 
          onClick={handleSchedule} 
          variant="outline" 
          className="flex-1" 
          data-testid="button-schedule"
          disabled={scheduleNewsletterMutation.isPending || createNewsletterMutation.isPending}
        >
          <Clock className="h-4 w-4 mr-2" />
          Programar Envío
        </Button>
      </div>

      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent data-testid="dialog-schedule">
          <DialogHeader>
            <DialogTitle>Programar Envío</DialogTitle>
            <DialogDescription>
              Selecciona la fecha y hora en que deseas enviar este newsletter
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="datetime">Fecha y Hora</Label>
              <Input
                id="datetime"
                type="datetime-local"
                value={scheduledDateTime}
                onChange={(e) => setScheduledDateTime(e.target.value)}
                data-testid="input-schedule-datetime"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={confirmSchedule}
              disabled={scheduleNewsletterMutation.isPending}
              data-testid="button-confirm-schedule"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              {scheduleNewsletterMutation.isPending ? "Programando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
