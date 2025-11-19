import { Card } from "@/components/ui/card";
import { Newspaper, Mail, Zap, Clock } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <div className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          <div className="text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
              <Newspaper className="w-12 h-12 text-primary" />
              <h1 className="text-5xl font-bold">
                Newsletter AI
              </h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mb-8">
              Automatiza tu newsletter con inteligencia artificial. Busca, resume y envía noticias personalizadas a tu audiencia.
            </p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <LoginForm />
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
          <Card className="p-6 hover-elevate transition-all">
            <Newspaper className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Búsqueda Personalizada</h3>
            <p className="text-muted-foreground">
              Define tus fuentes y temas de interés. El sistema busca automáticamente las noticias más relevantes.
            </p>
          </Card>

          <Card className="p-6 hover-elevate transition-all">
            <Zap className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Resúmenes con IA</h3>
            <p className="text-muted-foreground">
              OpenAI genera resúmenes concisos y profesionales de cada noticia automáticamente.
            </p>
          </Card>

          <Card className="p-6 hover-elevate transition-all">
            <Mail className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Newsletters Hermosos</h3>
            <p className="text-muted-foreground">
              Crea newsletters profesionales con plantillas personalizables y envíalos a tu lista.
            </p>
          </Card>

          <Card className="p-6 hover-elevate transition-all">
            <Clock className="w-10 h-10 text-primary mb-4" />
            <h3 className="text-lg font-semibold mb-2">Programación Flexible</h3>
            <p className="text-muted-foreground">
              Programa tus envíos con la frecuencia que desees. Todo funciona automáticamente.
            </p>
          </Card>
        </div>

        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold mb-6">Cómo funciona</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                1
              </div>
              <h3 className="font-semibold">Configura tus fuentes</h3>
              <p className="text-muted-foreground text-sm">
                Añade las URLs de noticias que quieres monitorear y define tus temas de interés
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                2
              </div>
              <h3 className="font-semibold">IA genera resúmenes</h3>
              <p className="text-muted-foreground text-sm">
                El sistema busca noticias y genera resúmenes automáticos con inteligencia artificial
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto">
                3
              </div>
              <h3 className="font-semibold">Envía tu newsletter</h3>
              <p className="text-muted-foreground text-sm">
                Selecciona las noticias, personaliza y envía o programa tu newsletter
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center text-sm text-muted-foreground">
          <p>© 2025 Newsletter AI Platform. Powered by OpenAI & Replit.</p>
        </div>
      </div>
    </div>
  );
}
