const WhatsAppButton = () => {
  const numero = "5535988183184";
  const mensagem = "Olá, vi a demonstração do sistema e gostaria de mais informações.";

  return (
    <a
      href={`https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition-transform duration-300 hover:scale-110 hover:shadow-xl"
    >
      <img
        src="https://cdn-icons-png.flaticon.com/512/733/733585.png"
        alt="WhatsApp"
        className="h-8 w-8"
      />
    </a>
  );
};

export default WhatsAppButton;
