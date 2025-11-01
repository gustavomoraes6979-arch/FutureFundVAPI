// server.js (Dia 6) - com integração ao vapiMock, painel e histórico
import express from "express";
import bodyParser from "body-parser";
import chalk from "chalk";
import fs from "fs/promises";
import path from "path";
import { simulateVapiRequest } from "./vapiMock.js"; // IMPORT do mock da VAPI

const app = express();
const PORT = 4000;
const LOG_DIR = path.join(process.cwd(), "logs");
const LOG_FILE = path.join(LOG_DIR, "history.json");

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(process.cwd(), "public"))); // para o dashboard

// ======= Funções auxiliares =======
async function ensureLogDir() {
  try {
    await fs.mkdir(LOG_DIR, { recursive: true });
  } catch (err) {
    console.warn("⚠️ Erro ao criar pasta logs:", err.message);
  }
}

async function readHistory() {
  try {
    const raw = await fs.readFile(LOG_FILE, "utf8");
    return JSON.parse(raw || "[]");
  } catch {
    return [];
  }
}

async function writeHistory(arr) {
  await fs.writeFile(LOG_FILE, JSON.stringify(arr, null, 2), "utf8");
}

// ======= Webhook =======
app.post("/webhook", async (req, res) => {
  const data = req.body || {};
  const timestamp = new Date().toISOString();

  console.log(chalk.cyan("\n📩 Nova requisição recebida:"));
  console.log(chalk.yellow(JSON.stringify(data, null, 2)));

  // Chama a VAPI fake para gerar resposta (pode retornar erro ou sucesso)
  let aiResponse;
  try {
    aiResponse = await simulateVapiRequest(data);
    // garantir campos mínimos
    if (!aiResponse.processedAt) aiResponse.processedAt = new Date().toISOString();
    if (!aiResponse.engine) aiResponse.engine = "FutureFund VAPI Mock v1.0";
  } catch (err) {
    // fallback caso o mock lance erro inesperado
    console.error(chalk.red("Erro no vapiMock:"), err.message || err);
    aiResponse = {
      message: `Erro interno ao processar ID ${data.id ?? data.appointment_id ?? "N/A"}`,
      status: "error",
      processedAt: new Date().toISOString(),
      engine: "FutureFund VAPI Mock v1.0"
    };
  }

  // Monta entrada de log completa (inclui engine e info do processamento)
  const entry = {
    receivedAt: timestamp,
    payload: data,
    aiResponse,
    engine: aiResponse.engine ?? "FutureFund VAPI Mock v1.0"
  };

  // Salva no histórico (append)
  try {
    await ensureLogDir();
    const history = await readHistory();
    history.push(entry);
    await writeHistory(history);
    console.log(chalk.green("📚 Entrada salva em logs/history.json"));
  } catch (err) {
    console.error(chalk.red("Erro ao salvar log:"), err.message);
  }

  // Log da resposta e retorno ao caller
  console.log(chalk.green("\n✅ Resposta automática da VAPI (mock):"));
  console.log(chalk.greenBright(JSON.stringify(aiResponse, null, 2)));

  // Se o mock devolveu status de erro, devolve 500; caso contrário 200
  if (aiResponse.status && aiResponse.status.toString().toLowerCase() === "error") {
    res.status(500).json(aiResponse);
  } else {
    res.status(200).json(aiResponse);
  }
});

// ======= Histórico JSON =======
app.get("/history", async (req, res) => {
  const history = await readHistory();
  res.json(history);
});

// ======= Histórico CSV =======
app.get("/history.csv", async (req, res) => {
  const history = await readHistory();
  const rows = [["receivedAt", "id", "action", "reason", "status", "aiMessage", "aiStatus", "engine", "processingTimeMs"]];
  history.forEach((h) => {
    const p = h.payload || {};
    const id = p.id ?? p.appointment_id ?? "";
    const action = p.action ?? "";
    const reason = (p.reason ?? "").replace(/"/g, '""');
    const status = p.status ?? "";
    const aiMessage = (h.aiResponse?.message ?? "").replace(/"/g, '""');
    const aiStatus = h.aiResponse?.status ?? "";
    const engine = h.engine ?? (h.aiResponse?.engine ?? "");
    const processingTimeMs = h.aiResponse?.processingTimeMs ?? "";
    rows.push([h.receivedAt, id, action, `"${reason}"`, status, `"${aiMessage}"`, aiStatus, engine, processingTimeMs]);
  });
  const csv = rows.map((r) => r.join(",")).join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="history.csv"');
  res.send(csv);
});

// ======= Painel visual (dashboard) =======
app.get("/", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "dashboard.html"));
});

// ======= Início do servidor =======
app.listen(PORT, () => {
  console.log(chalk.magentaBright(`🚀 Servidor ativo em http://localhost:${PORT}`));
  console.log(chalk.gray("Aguardando dados do webhook, demo ou painel...\n"));
});
