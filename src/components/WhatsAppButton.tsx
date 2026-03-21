const WhatsAppButton = () => {
  const numero = "5535988183184";
  const mensagem = "Olá, vi a demonstração do sistema e gostaria de mais informações.";

  const abrirWhatsApp = () => {
    const texto = encodeURIComponent(mensagem);
    const urlWeb = `https://api.whatsapp.com/send?phone=${numero}&text=${texto}`;

    try {
      window.open(urlWeb, "_blank", "noopener,noreferrer");
    } catch {
      window.location.href = urlWeb;
    }
  };

  return (
    <button
      type="button"
      onClick={abrirWhatsApp}
      title="Fale conosco no WhatsApp"
      aria-label="Fale conosco no WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition hover:scale-110"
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
