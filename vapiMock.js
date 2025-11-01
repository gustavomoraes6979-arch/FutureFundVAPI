// vapiMock.js
// Simulador da VAPI local — devolve respostas "reais" baseadas no payload

export async function simulateVapiRequest(data) {
  // Simula tempo de processamento (entre 100ms e 700ms)
  const delay = Math.floor(100 + Math.random() * 600);
  await new Promise(res => setTimeout(res, delay));

  // Erros simulados aleatórios (5% de chance)
  const failChance = Math.random();
  if (failChance < 0.05) {
    return {
      message: `Erro ao processar ID ${data.id ?? data.appointment_id ?? 'N/A'}. Tente novamente.`,
      status: "error",
      processedAt: new Date().toISOString(),
      engine: "FutureFund VAPI Mock v1.0"
    };
  }

  // Resposta adaptativa
  let message;
  switch ((data.action || "").toString().toLowerCase()) {
    case "cancel_appointment":
      message = `Agendamento ${data.id ?? data.appointment_id ?? ''} cancelado com sucesso. Reembolso/processamento pendente.`;
      break;
    case "reschedule_appointment":
      message = `Agendamento ${data.id ?? data.appointment_id ?? ''} reagendado para o próximo horário disponível.`;
      break;
    case "confirm_appointment":
      message = `Agendamento ${data.id ?? data.appointment_id ?? ''} confirmado.`;
      break;
    default:
      message = `Ação ${data.action ?? 'unknown'} processada para ID ${data.id ?? data.appointment_id ?? ''}.`;
  }

  return {
    message,
    status: "success",
    processedAt: new Date().toISOString(),
    engine: "FutureFund VAPI Mock v1.0",
    processingTimeMs: delay
  };
}
