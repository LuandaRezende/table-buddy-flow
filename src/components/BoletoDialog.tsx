import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Copy, Download, FileText, Landmark, Printer, QrCode } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface BoletoDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  planName: string;
  price: string;
}

export function BoletoDialog({ isOpen, onOpenChange, planName, price }: BoletoDialogProps) {
  const [step, setStep] = useState<"form" | "view">("form");
  const [formData, setFormData] = useState({
    name: "",
    document: "",
    email: "",
    address: "",
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.document || !formData.email) {
      toast.error("Por favor, preencha todos os campos obrigatórios.");
      return;
    }
    setStep("view");
    toast.success("Boleto gerado com sucesso!");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Linha digitável copiada!");
  };

  const priceInCents = (parseInt(price) * 100).toString().padStart(10, "0");
  const barcode = `00190.00009 03061.210007 00001.012345 1 9543${priceInCents}`;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) setTimeout(() => setStep("form"), 300);
    }}>
      <DialogContent className="sm:max-w-[600px] overflow-hidden p-0 border-none bg-background/95 backdrop-blur-xl">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-primary to-primary/40" />
        
        <AnimatePresence mode="wait">
          {step === "form" ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="p-6 md:p-8"
            >
              <DialogHeader className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-bold">Assinatura Mensal</DialogTitle>
                    <DialogDescription>
                      Preencha os dados abaixo para gerar o boleto de pagamento.
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="name">Nome Completo ou Razão Social *</Label>
                    <Input
                      id="name"
                      placeholder="Ex: Restaurante do João LTDA"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-muted/50 border-border/50 focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="document">CPF ou CNPJ *</Label>
                    <Input
                      id="document"
                      placeholder="00.000.000/0000-00"
                      value={formData.document}
                      onChange={(e) => setFormData({ ...formData, document: e.target.value })}
                      className="bg-muted/50 border-border/50 focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail para Cobrança *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@exemplo.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="bg-muted/50 border-border/50 focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="address">Endereço (Opcional)</Label>
                    <Input
                      id="address"
                      placeholder="Rua, Número, Bairro, Cidade - UF"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="bg-muted/50 border-border/50 focus:border-primary"
                    />
                  </div>
                </div>

                <Card className="bg-primary/5 border-primary/20 mt-6 overflow-hidden">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">Resumo da Assinatura</p>
                      <p className="font-bold text-lg">{planName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Valor Total</p>
                      <p className="font-black text-2xl text-primary">R$ {price},00</p>
                    </div>
                  </CardContent>
                </Card>

                <DialogFooter className="mt-8">
                  <Button type="submit" className="w-full h-12 rounded-full font-bold text-base shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]">
                    Gerar Boleto Agora
                  </Button>
                </DialogFooter>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 md:p-8"
            >
              <DialogHeader className="mb-6 text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-8 w-8 text-green-500" />
                </div>
                <DialogTitle className="text-2xl font-bold">Boleto Disponível!</DialogTitle>
                <DialogDescription>
                  Seu boleto foi gerado e enviado para <strong>{formData.email}</strong>.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                <Card className="border-dashed border-2 border-border bg-card/50 overflow-hidden">
                  <div className="p-4 bg-muted/30 border-b flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Landmark className="h-4 w-4 text-primary" />
                      <span className="font-bold text-sm">CERVEFY PAGAMENTOS</span>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">Vencimento: 20/05/2024</span>
                  </div>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-end border-b border-border/50 pb-2">
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Pagador</span>
                        <span className="font-bold text-sm">{formData.name}</span>
                      </div>
                      <div className="flex justify-between items-end border-b border-border/50 pb-2">
                        <span className="text-xs text-muted-foreground uppercase font-bold tracking-tighter">Valor</span>
                        <span className="font-bold text-lg text-primary">R$ {price},00</span>
                      </div>
                      
                      <div className="pt-2">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold mb-2">Linha Digitável</p>
                        <div className="flex gap-2">
                          <code className="flex-grow bg-muted p-2 rounded text-[11px] font-mono break-all leading-tight border border-border">
                            {barcode}
                          </code>
                          <Button variant="outline" size="icon" onClick={() => copyToClipboard(barcode)} className="shrink-0">
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <div className="p-4 bg-muted/10 flex flex-col items-center gap-4">
                     <div className="h-24 w-full bg-white rounded border flex items-center justify-center overflow-hidden grayscale contrast-125">
                        {/* Mock Barcode Graphic */}
                        <div className="w-full flex items-center justify-center gap-[1px]">
                          {Array.from({ length: 120 }).map((_, i) => (
                            <div 
                              key={i} 
                              className="bg-black" 
                              style={{ 
                                width: Math.random() > 0.5 ? '1px' : (Math.random() > 0.8 ? '3px' : '2px'),
                                height: '50px'
                              }} 
                            />
                          ))}
                        </div>
                     </div>
                  </div>
                </Card>

                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="gap-2 h-11 rounded-full font-semibold">
                    <Download className="h-4 w-4" /> PDF
                  </Button>
                  <Button variant="outline" className="gap-2 h-11 rounded-full font-semibold">
                    <Printer className="h-4 w-4" /> Imprimir
                  </Button>
                </div>
                
                <Button className="w-full h-12 rounded-full font-bold text-base bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20 gap-2">
                  <QrCode className="h-5 w-5" /> Pagar via PIX (Rápido)
                </Button>
              </div>

              <div className="mt-8 text-center">
                <Button variant="link" onClick={() => setStep("form")} className="text-muted-foreground text-xs">
                  Corrigir dados do pagador
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
