const WhatsAppButton = () => {
  const numero = "5535988183184";
  const mensagem = "Olá, vi a demonstração do sistema e gostaria de mais informações.";

  const abrirWhatsApp = () => {
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
    
    // Abre em nova aba para evitar bloqueio de iframe
    window.open(url, "_blank");
  };

  return (
    <button
      onClick={abrirWhatsApp}
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg hover:scale-110 transition"
    >
      <img
        src="https://cdn-icons-png.flaticon.com/512/733/733585.png"
        alt="WhatsApp"
        className="h-8 w-8"
      />
    </button>
  );
};

export default WhatsAppButton;
