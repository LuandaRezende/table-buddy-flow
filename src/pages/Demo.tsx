import { Link } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Utensils,
  LayoutGrid,
  Users,
  Clock,
  QrCode,
  Smartphone,
  Shield,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: LayoutGrid,
    title: "Gestão de Mesas",
    description:
      "Visualize todas as mesas do restaurante em tempo real. Marque como livre ou ocupada com um toque.",
  },
  {
    icon: Users,
    title: "Fila de Espera",
    description:
      "Gerencie a fila de espera com nome do cliente, tamanho do grupo e posição automática.",
  },
  {
    icon: QrCode,
    title: "Link Público",
    description:
      "Seus clientes acessam o status das mesas e entram na fila pelo celular, sem instalar nada.",
  },
  {
    icon: Shield,
    title: "Controle de Acesso",
    description:
      "Sistema de login seguro com papéis de admin e equipe para cada restaurante.",
  },
];

const steps = [
  {
    number: "01",
    title: "Crie sua conta",
    description: "Cadastre seu restaurante em segundos e acesse o painel de gestão.",
  },
  {
    number: "02",
    title: "Configure suas mesas",
    description: "Adicione as mesas com nome e capacidade. Atualize o status em tempo real.",
  },
  {
    number: "03",
    title: "Compartilhe o link",
    description: "Envie o link público para seus clientes verem a disponibilidade e entrarem na fila.",
  },
];

const benefits = [
  "Interface mobile-first, feita para agilidade",
  "Fila de espera com autoatendimento",
  "Dados em tempo real para sua equipe",
  "Sem instalação — funciona no navegador",
  "Tema claro e escuro",
  "100% gratuito para começar",
];

export default function Demo() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center">
              <Utensils className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">Mesa Manager</span>
          </Link>
          <ThemeToggle />
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/30 pointer-events-none" />
        <div className="mx-auto max-w-5xl px-4 py-20 md:py-32 text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm text-muted-foreground mb-6 animate-fade-in">
            <Smartphone className="h-4 w-4" />
            <span>Mobile-first · Tempo real</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6 animate-fade-in">
            Gerencie suas mesas
            <br />
            <span className="text-primary">sem complicação</span>
          </h1>
          <p className="mx-auto max-w-xl text-lg text-muted-foreground mb-8 animate-fade-in">
            O Mesa Manager ajuda restaurantes a controlar mesas, fila de espera e
            atendimento — tudo em tempo real, direto do celular.
          </p>
          <div className="flex items-center justify-center animate-fade-in">
            <Button asChild variant="outline" size="lg">
              <a href="#funcionalidades">Ver funcionalidades</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="funcionalidades" className="py-16 md:py-24 bg-muted/50">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Funcionalidades Principais
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-lg mx-auto">
            Tudo que seu restaurante precisa para organizar o atendimento.
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            {features.map((f) => (
              <Card
                key={f.title}
                className="group hover:shadow-lg transition-shadow duration-300 border-border/60"
              >
                <CardContent className="p-6 flex gap-4">
                  <div className="h-12 w-12 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <f.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {f.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Como Funciona
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-lg mx-auto">
            Três passos simples para começar a usar.
          </p>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.number} className="relative text-center group">
                <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center text-2xl font-extrabold group-hover:scale-110 transition-transform duration-300">
                  {s.number}
                </div>
                <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {s.description}
                </p>
                {i < steps.length - 1 && (
                  <ChevronRight className="hidden md:block absolute top-8 -right-4 h-6 w-6 text-muted-foreground/40" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 md:py-24 bg-muted/50">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Por que usar o Mesa Manager?
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-lg mx-auto">
            Vantagens que fazem a diferença no dia a dia.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 max-w-2xl mx-auto">
            {benefits.map((b) => (
              <div
                key={b}
                className="flex items-center gap-3 rounded-xl border bg-card p-4"
              >
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                <span className="text-sm font-medium">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <div className="rounded-3xl bg-primary/5 border border-primary/20 p-10 md:p-16">
            <Clock className="mx-auto h-10 w-10 text-primary mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Pronto para organizar seu restaurante?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Quer saber mais? Entre em contato com a gente.
            </p>
            <a
              href="mailto:rezende-srs@hotmail.com"
              className="text-primary underline underline-offset-4 hover:text-primary/80 transition-colors text-lg font-medium"
            >
              Fale conosco
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-10">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col items-center md:items-start gap-2">
              <div className="flex items-center gap-2">
                <Utensils className="h-5 w-5 text-primary" />
                <span className="text-lg font-bold tracking-widest uppercase text-foreground">
                  Z4 Tecnologia
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Soluções inteligentes para gestão de restaurantes
              </p>
            </div>

            <div className="flex flex-col items-center md:items-end gap-2">
              <a
                href="https://wa.me/5535988183184?text=Ol%C3%A1%2C%20vi%20a%20demonstra%C3%A7%C3%A3o%20do%20sistema%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es."
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                <Smartphone className="h-4 w-4 text-primary" />
                WhatsApp: (35) 98818-3184
              </a>
              <a
                href="mailto:rezende-srs@hotmail.com"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                rezende-srs@hotmail.com
              </a>
            </div>
          </div>

          <div className="mt-6 border-t pt-4 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} Z4 Tecnologia. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}
