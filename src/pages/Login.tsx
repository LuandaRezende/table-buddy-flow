import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const isStrongPassword = (password: string) =>
  password.length >= 12 &&
  /[a-z]/.test(password) &&
  /[A-Z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

export default function Login() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Signup state
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [signupLoading, setSignupLoading] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [adminCodeOpen, setAdminCodeOpen] = useState(false);
  const [adminCode, setAdminCode] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);

    const { error } = await signIn(loginEmail, loginPassword);

    if (error) {
      toast({ title: "Erro no login", description: error.message, variant: "destructive" });
    } else {
      navigate("/admin");
    }

    setLoginLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStrongPassword(signupPassword)) {
      toast({ title: "Senha fraca", description: "Use no mínimo 12 caracteres, incluindo letras maiúsculas e minúsculas, número e símbolo.", variant: "destructive" });
      return;
    }
    setAdminCode("");
    setAdminCodeOpen(true);
  };

  const handleAdminCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupLoading(true);

    const { error } = await signUp(signupEmail, signupPassword, restaurantName, adminCode);

    if (error) {
      const isAuthorizationError = /código administrativo/i.test(error.message);
      toast({
        title: isAuthorizationError ? "Autorização administrativa" : "Erro no cadastro",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setAdminCodeOpen(false);
      toast({ title: "Conta criada!", description: "Você foi conectado automaticamente." });
      navigate("/admin");
    }

    setAdminCode("");
    setSignupLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10 mt-4">
          <div className="h-[200px] w-[200px] relative flex items-center justify-center mb-5 transform transition-transform hover:scale-105">
            <img src="/images/logo-fundo-transparente.png" alt="Logo" className="w-full h-full object-contain drop-shadow-lg" />
          </div>
          <div className="flex flex-col items-center">
            <h1 className="text-4xl font-black text-foreground tracking-tight leading-none">Cervefy</h1>
            <p className="text-[11px] font-bold text-primary tracking-[0.2em] uppercase mt-1.5 mb-1">
              Gestão Inteligente
            </p>
          </div>
          <p className="text-muted-foreground text-sm text-center mt-2 font-medium">
            Gerencie as mesas do seu restaurante
          </p>
        </div>

        <Card>
          <Tabs defaultValue="login">
            <CardHeader className="pb-2">
              <TabsList className="w-full">
                <TabsTrigger value="login" className="flex-1">Entrar</TabsTrigger>
                <TabsTrigger value="signup" className="flex-1">Criar Conta</TabsTrigger>
              </TabsList>
            </CardHeader>

            <CardContent>
              <TabsContent value="login" className="mt-0">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Senha</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showLoginPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        tabIndex={-1}
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={loginLoading}>
                    {loginLoading ? "Entrando..." : "Entrar"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-0">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="restaurant-name">Nome do Restaurante</Label>
                    <Input
                      id="restaurant-name"
                      placeholder="Meu Restaurante"
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Senha</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showSignupPassword ? "text" : "password"}
                        placeholder="Mínimo 12 caracteres, com maiúscula, número e símbolo"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        minLength={12}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword(!showSignupPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        tabIndex={-1}
                      >
                        {showSignupPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Use 12 ou mais caracteres, com letras maiúsculas e minúsculas, número e símbolo.</p>
                  <Button type="submit" className="w-full">
                    {signupLoading ? "Criando conta..." : "Criar Conta"}
                  </Button>
                </form>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>

        <div className="text-center mt-6 space-y-2">
          <Link
            to="/demo"
            className="text-sm text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
          >
            Demonstração do projeto
          </Link>
          <p className="text-xs text-muted-foreground">
            Sistema de gerenciamento de mesas para restaurantes
          </p>
        </div>
      </div>
      <Dialog open={adminCodeOpen} onOpenChange={setAdminCodeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="h-6 w-6" /></div>
            <DialogTitle>Autorização administrativa</DialogTitle>
            <DialogDescription>Confirme o código administrativo para liberar o cadastro de uma nova conta.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdminCodeSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-signup-code">Código de autorização</Label>
              <Input id="admin-signup-code" type="password" autoComplete="off" value={adminCode} onChange={(event) => setAdminCode(event.target.value)} required autoFocus />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAdminCodeOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={signupLoading}>{signupLoading ? "Criando conta..." : "Autorizar cadastro"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
