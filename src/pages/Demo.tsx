import { Link } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion } from "framer-motion";
import {
  Table2,
  LayoutGrid,
  Users,
  Clock,
  QrCode,
  Smartphone,
  Shield,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  MonitorSmartphone,
  Mail,
  Check,
  Star,
  Quote,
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
  "Interface mobile-first para agilidade",
  "Fila de espera com autoatendimento",
  "Dados em tempo real para sua equipe",
  "Sem instalação — funciona no navegador",
  "Tema claro e escuro",
  "100% gratuito para começar",
];

const testimonials = [
  {
    name: "Carlos Eduardo",
    role: "Proprietário",
    restaurant: "Cantina da Mama",
    content: "O Servefy revolucionou nosso atendimento aos finais de semana. A fila de espera no celular dos clientes acabou com a aglomeração na porta do restaurante e melhorou muito a experiência.",
    rating: 5,
  },
  {
    name: "Juliana Silva",
    role: "Gerente de Salão",
    restaurant: "Steakhouse Point",
    content: "A visão geral das mesas em tempo real facilita demais o trabalho da nossa equipe. Conseguimos girar as mesas mais rápido e reduzir o tempo de espera. Sistema super intuitivo!",
    rating: 5,
  },
  {
    name: "Roberto Alves",
    role: "Sócio",
    restaurant: "Sushi Lounge",
    content: "Excelente plataforma. A possibilidade de os garçons marcarem a mesa como livre direto do celular agilizou toda a nossa operação. Recomendo muito!",
    rating: 5,
  },
];

const pricingPlans = [
  {
    name: "Plano Mensal",
    price: "149",
    period: "mês",
    description: "Ideal para restaurantes que querem modernizar sua gestão.",
    features: [
      "Gestão de mesas ilimitada",
      "Fila de espera inteligente",
      "Acesso via QR Code em tempo real",
      "Múltiplos perfis de acesso",
      "Suporte por e-mail e WhatsApp",
    ],
    popular: false,
    buttonText: "Assinar Mensal",
  },
  {
    name: "Plano Anual",
    price: "1490",
    period: "ano",
    billingInfo: "faturado uma única vez ao ano",
    description: "A escolha mais vantajosa. Economia incrível para o seu negócio.",
    features: [
      "Todas as funções do plano Mensal",
      "Prioridade máxima no suporte",
      "Treinamento online para sua equipe",
      "Acesso antecipado a novidades",
      "Relatórios de atendimento (Em breve)",
    ],
    popular: true,
    buttonText: "Assinar Anual",
  },
];

export default function Demo() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-foreground">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-border/40 bg-background/60 backdrop-blur-xl transition-all">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-3">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
              <Table2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="font-black text-xl tracking-tight leading-none text-foreground mt-0.5">Servefy</span>
              <span className="text-[10px] font-bold text-primary tracking-widest uppercase mt-0.5">Gestão de Mesas</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button asChild className="rounded-full shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
              <a href="#funcionalidades">Descobrir Mais</a>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden flex flex-col items-center">
        {/* Background glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] bg-primary/10 blur-[100px] rounded-full pointer-events-none -z-10" />
        <div className="absolute top-1/4 right-0 w-[30vw] h-[30vw] min-w-[300px] bg-accent/10 blur-[120px] rounded-full pointer-events-none -z-10" />
        
        <div className="mx-auto max-w-6xl px-4 text-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary mb-8"
          >
            <Smartphone className="h-4 w-4" />
            <span>Mobile-first · Tempo real</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1] mb-6"
          >
            Gerencie suas mesas <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
              sem complicação
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto max-w-2xl text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed font-medium"
          >
            O Servefy ajuda restaurantes a controlar mesas, fila de espera e atendimento — tudo instantaneamente e direto do celular.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button asChild size="lg" className="h-14 px-8 rounded-full text-base font-semibold shadow-xl shadow-primary/20 w-full sm:w-auto">
              <a href="#funcionalidades">
                Ver Funcionalidades <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-14 px-8 rounded-full text-base font-semibold border-border/50 bg-background/50 backdrop-blur-sm w-full sm:w-auto hover:bg-accent/50">
              <Link to="/">
                <MonitorSmartphone className="mr-2 h-5 w-5" /> Acessar Sistema
              </Link>
            </Button>
          </motion.div>

          {/* Device Mockup Graphic */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, type: "spring", stiffness: 100 }}
            className="mt-20 relative mx-auto max-w-lg"
          >
            <div className="rounded-2xl md:rounded-[2.5rem] border border-border/50 bg-card/40 backdrop-blur-2xl p-2 md:p-4 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              
              <img 
                src="/print-sistema.png" 
                alt="" 
                className="rounded-xl md:rounded-3xl w-full h-auto object-cover border border-border/50 shadow-inner"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="funcionalidades" className="py-24 relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-3">Poderoso & Simples</h2>
            <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-foreground">
              Funcionalidades que importam
            </h3>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Desenhamos cadar detalhe para que seu time foque no que realmente importa: atender bem os seus clientes.
            </p>
          </div>
          
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid gap-6 md:gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {features.map((f, i) => (
              <motion.div key={f.title} variants={itemVariants} className="h-full">
                <Card className="h-full group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 border-border/40 bg-card/60 backdrop-blur-sm relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <CardContent className="p-6 md:p-8 relative z-10 flex flex-col h-full">
                    <div className="h-14 w-14 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300 mb-6 shadow-none group-hover:shadow-lg group-hover:shadow-primary/20">
                      <f.icon className="h-7 w-7 text-primary group-hover:text-primary-foreground transition-colors duration-300" />
                    </div>
                    <h3 className="font-bold text-xl mb-3 tracking-tight">{f.title}</h3>
                    <p className="text-muted-foreground flex-grow leading-relaxed">
                      {f.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-muted/40 relative">
        <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
              Comece em 3 passos simples
            </h2>
            <p className="text-lg text-muted-foreground">
              A curva de aprendizado é praticamente zero. É só logar e usar.
            </p>
          </div>
          
          <div className="grid gap-12 md:gap-8 md:grid-cols-3 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-primary/20 via-primary/50 to-primary/20 -z-10" />
            
            {steps.map((s, i) => (
              <motion.div 
                key={s.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.5 }}
                className="relative text-center group"
              >
                <div className="mx-auto mb-6 h-24 w-24 rounded-3xl bg-background border-2 border-border/50 shadow-xl shadow-black/5 flex items-center justify-center relative z-10 group-hover:-translate-y-2 group-hover:border-primary/50 transition-all duration-300">
                  <span className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-br from-primary to-primary/50">
                    {s.number}
                  </span>
                  {/* Subtle ring glow */}
                  <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
                </div>
                <h3 className="font-bold text-2xl mb-3">{s.title}</h3>
                <p className="text-base text-muted-foreground leading-relaxed max-w-xs mx-auto">
                  {s.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24 relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-12 lg:mb-0"
            >
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-6 leading-tight">
                Tudo o que você espera de um sistema moderno.
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Despedimos do papel, da caneta e das planilhas complicadas. Bem-vindo à gestão do futuro, onde a experiência mobile é primária.
              </p>
              
              <div className="grid gap-4 sm:grid-cols-2">
                {benefits.map((b, i) => (
                  <div key={b} className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium text-foreground/80">{b}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="aspect-square md:aspect-auto md:h-[500px] w-full bg-gradient-to-tr from-primary/20 via-primary/5 to-accent/20 rounded-[3rem] p-8 md:p-12 relative overflow-hidden flex items-center justify-center shadow-2xl border border-white/10">
                <div className="absolute inset-0 bg-grid-white/5 opacity-20" />
                <div className="relative z-10 w-full max-w-sm rounded-[2rem] border-4 border-border/20 bg-background/80 backdrop-blur-2xl shadow-2xl overflow-hidden shadow-primary/20 group hover:scale-[1.02] transition-transform duration-500">
                  <div className="h-full flex flex-col pt-6 pb-2">
                    {/* Simulated App Top Bar */}
                    <div className="px-6 pb-4 border-b border-border/30 flex justify-between items-center mb-4">
                      <div className="h-6 w-24 bg-primary/20 rounded-full animate-pulse-soft" />
                      <div className="h-8 w-8 rounded-full bg-accent/30" />
                    </div>
                    {/* Simulated Table items */}
                    <div className="px-6 flex flex-col gap-3">
                       {[1,2,3].map((item) => (
                          <div key={item} className="w-full h-16 rounded-2xl bg-muted/40 flex items-center p-3 gap-3 border border-border/20 group-hover:border-border/50 transition-colors">
                            <div className="h-10 w-10 rounded-xl bg-background shadow-sm flex items-center justify-center text-xs font-bold text-muted-foreground">T{item}</div>
                            <div className="flex flex-col gap-2 flex-grow">
                              <div className="h-3 w-1/2 bg-foreground/10 rounded-full" />
                              <div className="h-2 w-1/3 bg-foreground/5 rounded-full" />
                            </div>
                            <div className={`h-4 w-4 rounded-full ${item === 2 ? 'bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-green-500/80 shadow-[0_0_8px_rgba(34,197,94,0.5)]'}`} />
                          </div>
                       ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="py-24 relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-3">Avaliações</h2>
            <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-foreground">
              O que dizem os restaurantes
            </h3>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Descubra como o Servefy, gestão inteligente e serviço rápido, tem ajudado estabelecimentos a elevar a experiência dos clientes.
            </p>
          </div>

          <div className="grid gap-6 md:gap-8 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div 
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="h-full"
              >
                <Card className="h-full border-border/60 bg-card/80 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300">
                  <CardContent className="p-6 md:p-8 flex flex-col h-full">
                    <Quote className="h-10 w-10 text-primary/40 mb-6 group-hover:text-primary/60 transition-colors duration-300" />
                    <div className="flex gap-1.5 mb-6">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="h-5 w-5 fill-yellow-500 text-yellow-500 drop-shadow-sm" />
                      ))}
                    </div>
                    <p className="text-foreground flex-grow mb-8 font-medium italic text-lg leading-relaxed">
                      "{t.content}"
                    </p>
                    <div className="flex items-center gap-4 mt-auto">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-lg shadow-inner shrink-0">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-base leading-tight text-foreground">{t.name}</p>
                        <p className="text-sm font-medium text-muted-foreground mt-1">{t.role} · {t.restaurant}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Planos de Preço */}
      <section id="planos" className="py-24 bg-muted/40 relative">
        <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-3">Planos e Preços</h2>
            <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-foreground">
              Invista na gestão do seu restaurante
            </h3>
            <p className="text-lg text-muted-foreground">
              Transparência total. Sem taxas ocultas e sem dor de cabeça.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {pricingPlans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.5 }}
                className="relative"
              >

                <Card className={`h-full flex flex-col relative overflow-hidden transition-all duration-300 ${plan.popular ? 'border-primary shadow-xl shadow-primary/10 md:-my-4 scale-100 md:scale-105 z-10 bg-background' : 'border-border/50 bg-card/60 backdrop-blur-sm'}`}>
                  {plan.popular && (
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
                  )}
                  <CardContent className="p-8 flex flex-col h-full">
                    <div className="mb-6">
                      <h4 className="text-2xl font-bold mb-2 flex items-center justify-between">
                        {plan.name}
                      </h4>
                      <p className="text-sm text-muted-foreground min-h-[40px]">{plan.description}</p>
                    </div>
                    <div className="mb-8">
                      <div className="flex items-end gap-1">
                        <span className="text-4xl font-black text-foreground">R$ {plan.price}</span>
                        <span className="text-muted-foreground font-medium pb-1">/{plan.period}</span>
                      </div>
                      {plan.billingInfo && (
                        <p className="text-xs text-muted-foreground mt-1">{plan.billingInfo}</p>
                      )}
                    </div>
                    <ul className="space-y-4 mb-8 flex-grow">
                      {plan.features.map((feature, j) => (
                        <li key={j} className="flex items-start gap-3">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-primary font-bold" />
                          </div>
                          <span className="text-sm text-foreground/80 leading-tight">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button 
                      asChild 
                      size="lg" 
                      className={`w-full rounded-full transition-transform hover:scale-105 ${plan.popular ? 'shadow-lg shadow-primary/25' : 'bg-sky-400 hover:bg-sky-500 text-white hover:text-white border-0'}`}
                      variant={plan.popular ? "default" : "outline"}
                    >
                      <a href="https://wa.me/5535988183184?text=Ol%C3%A1%2C%20tenho%20interesse%20em%20assinar%20o%20Mesa%20Manager!" target="_blank" rel="noopener noreferrer">
                         {plan.buttonText}
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 relative z-10 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-[3rem] bg-gradient-to-b from-primary/10 to-transparent border border-primary/20 p-10 md:p-20 shadow-2xl relative overflow-hidden group"
          >
            {/* Hover glow inside CTA */}
            <div className="absolute inset-x-0 top-0 h-[200px] bg-primary/20 blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            
            <Clock className="mx-auto h-12 w-12 text-primary mb-6" />
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-6">
              Pronto para evoluir o seu restaurante?
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Acesse nosso sistema ou entre em contato direto para começar.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
               <Button asChild size="lg" className="h-14 px-8 rounded-full text-base font-semibold shadow-xl shadow-primary/20 w-full sm:w-auto transform hover:scale-105 transition-transform duration-300">
                <Link to="/">
                  Acessar Plataforma
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="h-14 px-8 rounded-full text-base font-semibold w-full sm:w-auto">
                <a href="mailto:rezende-srs@hotmail.com">
                  Falar com Consultor
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-background/50 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col items-center md:items-start gap-2">
              <Link to="/" className="flex items-center gap-3 group">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Table2 className="h-4 w-4 text-primary" />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold tracking-tight text-foreground leading-none mt-0.5">
                    Servefy
                  </span>
                  <span className="text-[9px] font-bold text-primary tracking-wider uppercase mt-0.5">Gestão de Mesas</span>
                </div>
              </Link>
              <p className="text-sm text-muted-foreground">
                Soluções inteligentes para gestão de restaurantes
              </p>
            </div>

            <div className="flex flex-col items-center md:items-end gap-3">
              <a
                href="https://wa.me/5535988183184?text=Ol%C3%A1%2C%20vi%20a%20demonstra%C3%A7%C3%A3o%20do%20sistema%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20 transition-colors text-sm font-semibold"
              >
                <img
                  src="https://cdn-icons-png.flaticon.com/512/733/733585.png"
                  alt="WhatsApp"
                  className="h-4 w-4"
                />
                WhatsApp
              </a>
              <a
                href="mailto:rezende-srs@hotmail.com"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm font-semibold"
                title="Enviar E-mail"
              >
                <Mail className="h-4 w-4" />
                E-mail
              </a>
            </div>
          </div>

          <div className="mt-10 border-t border-border/40 pt-6 text-center text-sm font-medium text-muted-foreground flex flex-col items-center gap-2">
            © {new Date().getFullYear()} Z4 Tecnologia. Todos os direitos reservados.
            <div className="text-xs text-muted-foreground/60 flex items-center gap-1">
              Desenvolvido com carinho para o seu negócio <Table2 className="h-3 w-3 inline" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
