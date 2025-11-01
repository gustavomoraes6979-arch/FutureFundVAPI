// autoDemo.js (Versão corrigida e compatível com Windows)
// Envia cenários simulados para /webhook e registra logs detalhados

import fs from "fs";
import axios from "axios";
import chalk from "chalk";
import { log } from "./logger.js"; // Importa função unificada de log
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const webhookURL = "http://localhost:4000/webhook";
const scenariosFile = path.join(__dirname, "scenarios.json");

// ----------------------
// Lê e valida o arquivo scenarios.json
// ----------------------
function readScenarios() {
  if (!fs.existsSync(scenariosFile)) {
    log(`Arquivo ${scenariosFile} não encontrado.`, "error");
    process.exit(1);
  }
  try {
    const raw = fs.readFileSync(scenariosFile, "utf-8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      log("O arquivo de cenários deve conter um array JSON.", "error");
      process.exit(1);
    }
    log(`Foram carregados ${parsed.length} cenários.`, "info");
    return parsed;
  } catch (err) {
    log(`Erro ao ler ${scenariosFile}: ${err.message}`, "error");
    process.exit(1);
  }
}

// ----------------------
// Envia cada cenário simulando chamadas à VAPI
// ----------------------
async function sendScenario(scenario) {
  const id = scenario.id ?? Math.floor(Math.random() * 100000);
  const label = `ID ${id}`;
  log(`Enviando ${label} ...`, "info");

  try {
    const resp = await axios.post(webhookURL, scenario, { timeout: 5000 });
    log(`✅ Enviado com sucesso: ${label} → status ${resp.status}`, "success");
    log(`Response: ${JSON.stringify(resp.data)}`, "info");

    return { ok: true, status: resp.status, body: resp.data };
  } catch (err) {
    const status = err.response?.status ?? "NETWORK";
    log(`❌ Falha ao enviar ${label} → Status: ${status}`, "error");
    log(`Erro detalhado: ${err.message}`, "warn");
    return { ok: false, status, error: err.message || String(err) };
  }
}

// ----------------------
// Executa a simulação completa
// ----------------------
async function runDemo() {
  console.log(chalk.cyan("\n🚀 Iniciando demo automática (com logger)...\n"));
  const scenarios = readScenarios();

  for (const scenario of scenarios) {
    await sendScenario(scenario);
    await new Promise((r) => setTimeout(r, 250));
  }

  log("🎯 Demo finalizada com sucesso!", "success");
  console.log(chalk.blue("\n✅ Todos os cenários foram processados.\n"));
}

// ----------------------
// Execução direta (corrigido para Windows)
// ----------------------
if (process.argv[1] && process.argv[1].includes("autoDemo.js")) {
  runDemo();
}

export { runDemo };
