type WaitlistEmailDetails = {
  to: string;
  customerName: string;
  restaurantName: string;
  tableName: string;
  partySize: number;
  expiresAt?: string;
  confirmationToken?: string;
  idempotencyKey: string;
  cancelled?: boolean;
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
}[character] ?? character));

export async function sendWaitlistEmail(details: WaitlistEmailDetails) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("EMAIL_FROM");
  const appUrl = Deno.env.get("PUBLIC_APP_URL");
  if (!apiKey || !from || !appUrl) throw new Error("Transactional email is not configured.");

  const customer = escapeHtml(details.customerName);
  const restaurant = escapeHtml(details.restaurantName);
  const table = escapeHtml(details.tableName);
  let subject: string;
  let html: string;

  if (details.cancelled) {
    subject = "Sua entrada na fila foi cancelada";
    html = `<p>Olá, ${customer}.</p><p>Não recebemos sua confirmação dentro do prazo. Sua entrada foi cancelada e a mesa foi liberada para outro grupo. Se ainda quiser atendimento, você poderá entrar novamente na fila.</p><p>${restaurant}</p>`;
  } else {
    if (!details.confirmationToken || !details.expiresAt) throw new Error("Confirmation email details are incomplete.");
    const confirmationUrl = `${appUrl.replace(/\/$/, "")}/confirmar-presenca?token=${encodeURIComponent(details.confirmationToken)}`;
    const deadline = new Date(details.expiresAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    subject = "Sua vez chegou! Confirme sua presença.";
    html = `<p>Olá, ${customer}!</p><p>Uma mesa está disponível para seu grupo no restaurante ${restaurant}.</p><ul><li>Mesa: ${table}</li><li>Capacidade do grupo: ${details.partySize} pessoas</li><li>Confirme até ${deadline} (horário de Brasília)</li></ul><p><a href="${confirmationUrl}">Confirmar presença</a></p><p>Se não confirmar dentro do prazo, sua entrada será cancelada e a mesa disponibilizada para outra pessoa.</p>`;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": details.idempotencyKey,
    },
    body: JSON.stringify({ from, to: [details.to], subject, html }),
  });
  if (!response.ok) {
    console.error("Transactional email provider rejected a waitlist message.", response.status);
    throw new Error("Não foi possível enviar o e-mail de atualização da fila.");
  }
}
