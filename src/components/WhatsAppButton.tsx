import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const WhatsAppButton = () => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href="https://wa.me/5535988183184?text=Olá,%20vi%20a%20demonstração%20do%20sistema%20e%20gostaria%20de%20mais%20informações."
          target="_blank"
          rel="noopener noreferrer"
          title="Fale conosco no WhatsApp"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition-transform duration-300 hover:scale-110 hover:shadow-xl"
        >
          <img
            src="https://cdn-icons-png.flaticon.com/512/733/733585.png"
            alt="WhatsApp"
            className="h-8 w-8"
          />
        </a>
      </TooltipTrigger>
      <TooltipContent side="left">
        Fale conosco no WhatsApp
      </TooltipContent>
    </Tooltip>
  );
};

export default WhatsAppButton;
