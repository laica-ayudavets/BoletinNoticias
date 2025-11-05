import { HistoryTable } from "@/components/HistoryTable";

//todo: remove mock data - replace with real API call
const mockHistory = [
  {
    id: "1",
    subject: "Newsletter Semanal - Tecnología e Innovación",
    recipients: 150,
    sentAt: new Date(Date.now() - 86400000),
    status: "sent" as const,
    newsCount: 8,
  },
  {
    id: "2",
    subject: "Resumen Mensual - IA y Machine Learning",
    recipients: 200,
    sentAt: new Date(Date.now() - 86400000 * 7),
    status: "sent" as const,
    newsCount: 12,
  },
  {
    id: "3",
    subject: "Newsletter Especial - Blockchain y Criptomonedas",
    recipients: 180,
    sentAt: new Date(Date.now() + 86400000 * 2),
    status: "scheduled" as const,
    newsCount: 5,
  },
  {
    id: "4",
    subject: "Actualización Quincenal - Energías Renovables",
    recipients: 165,
    sentAt: new Date(Date.now() - 86400000 * 14),
    status: "sent" as const,
    newsCount: 10,
  },
  {
    id: "5",
    subject: "Newsletter Urgente - Seguridad Cibernética",
    recipients: 95,
    sentAt: new Date(Date.now() - 86400000 * 3),
    status: "failed" as const,
    newsCount: 6,
  },
];

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Historial de Newsletters</h1>
        <p className="text-muted-foreground mt-1">
          Revisa todos los newsletters enviados, programados y fallidos
        </p>
      </div>

      <HistoryTable history={mockHistory} />
    </div>
  );
}
