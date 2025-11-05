import { NewsGrid } from "../NewsGrid";

const mockNews = [
  {
    id: "1",
    title: "Avances en Inteligencia Artificial transforman la industria tecnológica",
    url: "https://example.com/1",
    source: "TechNews",
    date: new Date(Date.now() - 3600000 * 2),
    summary: "Los últimos desarrollos en IA generativa están revolucionando cómo trabajamos y creamos contenido, con implicaciones profundas para múltiples sectores."
  },
  {
    id: "2",
    title: "Nueva era de automatización en el desarrollo de software",
    url: "https://example.com/2",
    source: "DevDaily",
    date: new Date(Date.now() - 3600000 * 5),
    summary: "Las herramientas de IA están permitiendo a los desarrolladores ser más productivos que nunca, automatizando tareas repetitivas y mejorando la calidad del código."
  },
  {
    id: "3",
    title: "Blockchain y criptomonedas: El futuro de las finanzas digitales",
    url: "https://example.com/3",
    source: "FinanceToday",
    date: new Date(Date.now() - 3600000 * 8),
    summary: "La tecnología blockchain continúa evolucionando, ofreciendo nuevas oportunidades para transacciones seguras y descentralizadas en el ecosistema financiero global."
  },
  {
    id: "4",
    title: "Energías renovables alcanzan nuevo récord de adopción mundial",
    url: "https://example.com/4",
    source: "GreenTech",
    date: new Date(Date.now() - 3600000 * 12),
    summary: "El sector de energía solar y eólica experimenta un crecimiento sin precedentes, marcando un hito importante en la lucha contra el cambio climático."
  },
];

export default function NewsGridExample() {
  return (
    <div className="p-6">
      <NewsGrid news={mockNews} />
    </div>
  );
}
