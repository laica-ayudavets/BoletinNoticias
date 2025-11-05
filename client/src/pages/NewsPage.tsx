import { NewsGrid } from "@/components/NewsGrid";
import { Button } from "@/components/ui/button";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useLocation } from "wouter";

//todo: remove mock data - replace with real API call
const mockNews = [
  {
    id: "1",
    title: "Avances revolucionarios en Inteligencia Artificial generativa",
    url: "https://example.com/1",
    source: "TechNews",
    date: new Date(Date.now() - 3600000 * 2),
    summary: "Los últimos desarrollos en IA generativa están transformando múltiples industrias. Expertos predicen que veremos cambios significativos en cómo trabajamos y creamos contenido en los próximos años."
  },
  {
    id: "2",
    title: "Nueva era de automatización en desarrollo de software",
    url: "https://example.com/2",
    source: "DevDaily",
    date: new Date(Date.now() - 3600000 * 5),
    summary: "Las herramientas de IA permiten a desarrolladores ser más productivos, automatizando tareas repetitivas y mejorando la calidad del código mediante análisis inteligente."
  },
  {
    id: "3",
    title: "Blockchain transforma el sector financiero global",
    url: "https://example.com/3",
    source: "FinanceToday",
    date: new Date(Date.now() - 3600000 * 8),
    summary: "La tecnología blockchain ofrece nuevas oportunidades para transacciones seguras y descentralizadas, revolucionando el ecosistema financiero tradicional."
  },
  {
    id: "4",
    title: "Energías renovables alcanzan récord histórico de adopción",
    url: "https://example.com/4",
    source: "GreenTech",
    date: new Date(Date.now() - 3600000 * 12),
    summary: "El sector de energía solar y eólica experimenta crecimiento sin precedentes, marcando un hito importante en la transición hacia un futuro sostenible."
  },
  {
    id: "5",
    title: "Computación cuántica: Del laboratorio a aplicaciones reales",
    url: "https://example.com/5",
    source: "ScienceDaily",
    date: new Date(Date.now() - 3600000 * 18),
    summary: "Las computadoras cuánticas empiezan a resolver problemas prácticos en campos como criptografía, química y optimización de procesos industriales."
  },
  {
    id: "6",
    title: "Realidad aumentada redefine la experiencia de compra online",
    url: "https://example.com/6",
    source: "RetailNews",
    date: new Date(Date.now() - 3600000 * 24),
    summary: "Las tecnologías AR permiten a los consumidores visualizar productos en su entorno antes de comprar, mejorando la experiencia de comercio electrónico."
  },
];

export default function NewsPage() {
  const [, setLocation] = useLocation();

  const handleCompose = () => {
    setLocation("/compose");
  };

  const handleRefresh = () => {
    console.log("Refreshing news...");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Resultados de Búsqueda</h1>
          <p className="text-muted-foreground mt-1">
            Selecciona las noticias para incluir en tu newsletter
          </p>
        </div>
        <Button variant="outline" onClick={handleRefresh} data-testid="button-refresh">
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualizar
        </Button>
      </div>

      <NewsGrid news={mockNews} />

      <div className="flex justify-end pt-4">
        <Button onClick={handleCompose} size="lg" data-testid="button-continue-compose">
          Continuar con Newsletter
          <ArrowRight className="h-5 w-5 ml-2" />
        </Button>
      </div>
    </div>
  );
}
