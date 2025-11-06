import { useQuery } from "@tanstack/react-query";
import { HistoryTable } from "@/components/HistoryTable";
import { Card, CardContent } from "@/components/ui/card";
import type { Newsletter } from "@shared/schema";

export default function HistoryPage() {
  const { data: newsletters, isLoading } = useQuery<Newsletter[]>({
    queryKey: ['/api/newsletters'],
  });

  const transformedHistory = newsletters?.map(newsletter => ({
    id: newsletter.id,
    subject: newsletter.subject,
    recipients: newsletter.recipients.length,
    sentAt: new Date(newsletter.scheduledFor || newsletter.sentAt || newsletter.createdAt),
    status: newsletter.status as "draft" | "sent" | "scheduled" | "failed",
    newsCount: newsletter.selectedNewsIds.length,
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Historial de Newsletters</h1>
        <p className="text-muted-foreground mt-1">
          Revisa todos los newsletters enviados, programados y fallidos
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">Cargando historial...</p>
          </CardContent>
        </Card>
      ) : (
        <HistoryTable history={transformedHistory} />
      )}
    </div>
  );
}
