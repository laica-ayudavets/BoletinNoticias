import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Newspaper, Mail, Zap, Clock } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Newspaper className="w-12 h-12 text-primary" />
            <h1 className="text-5xl font-bold">
              Newsletter AI
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Automatiza tu newsletter con inteligencia artificial. Busca, resume y env\u00eda noticias personalizadas a tu audiencia.
          </p>
          <Button
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
            className="text-lg px-8 py-6"
          >
            Comenzar ahora
          </Button>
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

        <div className="mt-20 text-center">
          <Card className="p-12 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">¿Listo para comenzar?</h2>
            <p className="text-muted-foreground mb-8">
              Únete ahora y comienza a automatizar tus newsletters con inteligencia artificial.
            </p>
            <Button
              size="lg"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-login-bottom"
              className="text-lg px-8 py-6"
            >
              Iniciar sesión
            </Button>
          </Card>
        </div>

        <div className="mt-16 text-center text-sm text-muted-foreground">
          <p>© 2025 Newsletter AI Platform. Powered by OpenAI & Replit.</p>
        </div>
      </div>
    </div>
  );
}
