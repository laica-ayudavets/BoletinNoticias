import { HistoryTable } from "../HistoryTable";

const mockHistory = [
  {
    id: "1",
    subject: "Newsletter Semanal - Tecnología",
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
    subject: "Newsletter Especial - Blockchain",
    recipients: 180,
    sentAt: new Date(Date.now() + 86400000 * 2),
    status: "scheduled" as const,
    newsCount: 5,
  },
];

export default function HistoryTableExample() {
  return (
    <div className="p-6 max-w-4xl">
      <HistoryTable history={mockHistory} />
    </div>
  );
}
