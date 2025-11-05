import { EmailComposer } from "@/components/EmailComposer";

export default function ComposePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Crear Newsletter</h1>
        <p className="text-muted-foreground mt-1">
          Configura y envía tu newsletter con las noticias seleccionadas
        </p>
      </div>

      <EmailComposer selectedNewsCount={4} />
    </div>
  );
}
