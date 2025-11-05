import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, Clock, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface EmailComposerProps {
  selectedNewsCount?: number;
}

export function EmailComposer({ selectedNewsCount = 0 }: EmailComposerProps) {
  const [recipients, setRecipients] = useState("ejemplo@correo.com, otro@correo.com");
  const [subject, setSubject] = useState("Newsletter Semanal - Noticias de Tecnología");
  const [showPreview, setShowPreview] = useState(false);

  const handleSend = () => {
    console.log("Sending newsletter to:", recipients);
    console.log("Subject:", subject);
    console.log("News count:", selectedNewsCount);
  };

  const handleSchedule = () => {
    console.log("Scheduling newsletter");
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
              {selectedNewsCount} noticias seleccionadas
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
                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold mb-2">Noticia de ejemplo 1</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Este es un resumen generado por IA de la noticia seleccionada...
                  </p>
                  <a href="#" className="text-sm text-primary hover:underline">
                    Leer más →
                  </a>
                </div>

                <div className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold mb-2">Noticia de ejemplo 2</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Otro resumen automático de las noticias que has seleccionado...
                  </p>
                  <a href="#" className="text-sm text-primary hover:underline">
                    Leer más →
                  </a>
                </div>
              </div>

              <div className="border-t pt-4 text-xs text-muted-foreground">
                <p>Este newsletter fue generado automáticamente por Newsletter AI</p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      <div className="flex gap-4">
        <Button onClick={handleSend} className="flex-1" data-testid="button-send-now">
          <Send className="h-4 w-4 mr-2" />
          Enviar Ahora
        </Button>
        <Button onClick={handleSchedule} variant="outline" className="flex-1" data-testid="button-schedule">
          <Clock className="h-4 w-4 mr-2" />
          Programar Envío
        </Button>
      </div>
    </div>
  );
}
